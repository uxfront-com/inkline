/**
 * The keys Polar issues. Polar answers 200 for a key that's good, which it is while its subscription
 * runs, and one 404 for a mistyped, revoked or expired one. A key that was good once still gets the
 * versions of its paid years, so for that one this asks Polar what was paid. Anything else, like a
 * 429, a 5xx or no answer in time, means it can't tell.
 *
 * No request sends a `Polar-Version` header. Polar removes old versions and then answers 404, which
 * would refuse every key.
 *
 * No error here repeats the key or the token.
 */
import type { KeyAnswer, KeySource } from "./keys.ts";
import type { KnownKeys } from "./known-keys.ts";

/** The Worker's settings for Polar. Polar's address is a plain variable, and the rest are secrets. */
export interface PolarSettings {
	/** An organization token with the `license_keys:write` and `orders:read` scopes. */
	POLAR_TOKEN?: string;
	/** Polar's address: `https://api.polar.sh`, or `https://sandbox-api.polar.sh` for the sandbox. */
	POLAR_URL?: string;
	POLAR_ORGANIZATION_ID?: string;
	/** The benefits whose keys open Inkline Pro, with commas between them. */
	POLAR_BENEFIT_IDS?: string;
	/** The products whose orders pay for a year of it, with commas between them. */
	POLAR_PRODUCT_IDS?: string;
}

/** How long all of Polar's answers about one key can take together. */
export const TIMEOUT_SECONDS = 5;
const VALIDATE = "v1/license-keys/validate";
const KEYS = "v1/license-keys";
const ORDERS = "v1/orders/";
const NEWEST_FIRST = "-created_at";
/** The most orders Polar lists at once. */
const PAGE_SIZE = "100";
const STATUS = { ok: 200, notFound: 404 };
/** A full refund has a status of its own, `refunded`, and pays for nothing. */
const PAID = new Set(["paid", "partially_refunded"]);
const RUNNING = new Set(["active", "trialing"]);

/** The part of Polar's answer for a key that the endpoint reads, good or not. */
interface PolarKey {
	id: string;
	key: string;
	/** `granted`, `revoked` or `disabled`. */
	status: string;
	benefit_id: string;
	customer_id: string;
	expires_at: string | null;
}

/** The part of one of a customer's orders that the endpoint reads. */
interface PolarOrder {
	status: string;
	billing_reason: string;
	created_at: string;
	subscription: { status: string; trial_end: string | null } | null;
}

interface OrderPage {
	items: Array<PolarOrder>;
	pagination: { max_page: number };
}

/** What an answer holds, with none of it checked. It's `undefined` for a 404. */
type Answer<T> = Partial<T> | null | undefined;

/** Asks Polar with a `GET` of a path, or with a `POST` to validate a key. */
type Request = <T>(
	path: string,
	validate?: { key: string; organization_id: string },
) => Promise<Answer<T>>;

/** The value of a setting, which every check needs. */
function setting(settings: PolarSettings, name: keyof PolarSettings): string {
	const value = settings[name]?.trim();
	if (!value) {
		throw new Error(`${name} isn't set`);
	}
	return value;
}

/** The ids in a setting that holds several. Commas alone hold none, and no list of ids can be empty. */
function idsIn(settings: PolarSettings, name: keyof PolarSettings): Array<string> {
	const ids = setting(settings, name)
		.split(/[\s,]+/)
		.filter((id) => id !== "");
	if (ids.length === 0) {
		throw new Error(`${name} isn't set`);
	}
	return ids;
}

/** Polar's address with a slash at its end, so a path goes after the one it has. */
function baseUrl(address: string): string {
	if (!URL.canParse(address)) {
		throw new Error("POLAR_URL isn't an address");
	}
	return address.replace(/\/*$/, "/");
}

function timeOf(date: unknown, field: string): number {
	const time = typeof date === "string" ? Date.parse(date) : Number.NaN;
	if (Number.isNaN(time)) {
		throw new TypeError(`Polar's answer has no date in ${field}`);
	}
	return time;
}

function textOf(value: unknown, field: string): string {
	if (typeof value !== "string" || value === "") {
		throw new TypeError(`Polar's answer has no text in ${field}`);
	}
	return value;
}

/** A year after a date, both in milliseconds since 1970. */
function yearAfter(time: number): number {
	const end = new Date(time);
	end.setUTCFullYear(end.getUTCFullYear() + 1);
	return end.getTime();
}

/** The subscription an order is for, which each order that can pay for a year has. */
function subscriptionOf({ subscription }: PolarOrder): { status: string; trialEnd: number | null } {
	const trialEnd = subscription?.trial_end ?? null;
	return {
		status: textOf(subscription?.status, "subscription.status"),
		trialEnd: trialEnd === null ? null : timeOf(trialEnd, "subscription.trial_end"),
	};
}

/**
 * Whether an order paid for a year. A renewal does, and so does a subscription's first order, unless
 * it only started a trial: Polar calls that one paid too, with a total of 0. An added seat doesn't,
 * since it would stretch the year.
 */
function paidForYear(order: PolarOrder): boolean {
	if (!PAID.has(order.status)) {
		return false;
	}
	if (order.billing_reason === "subscription_cycle") {
		return true;
	}
	if (order.billing_reason !== "subscription_create") {
		return false;
	}
	const { trialEnd } = subscriptionOf(order);
	return trialEnd === null || timeOf(order.created_at, "created_at") >= trialEnd;
}

/** The newest order that paid a customer for a year of one of the products, when there's one. */
async function newestPaidYear(
	request: Request,
	customer: string,
	products: Array<string>,
): Promise<PolarOrder | undefined> {
	const query = new URLSearchParams({ customer_id: customer });
	for (const product of products) {
		query.append("product_id", product);
	}
	query.set("sorting", NEWEST_FIRST);
	query.set("limit", PAGE_SIZE);
	// A company that adds seats one by one can have more orders in a year than one page holds.
	for (let page = 1; ; page++) {
		query.set("page", String(page));
		const list = await request<OrderPage>(`${ORDERS}?${query.toString()}`);
		const pages = list?.pagination?.max_page;
		if (!Array.isArray(list?.items) || typeof pages !== "number") {
			throw new TypeError("Polar's answer has no list of orders");
		}
		const newest = list.items.find(paidForYear);
		if (newest || page >= pages) {
			return newest;
		}
	}
}

/** What a key that isn't good any more still gets: the versions up to its last paid year's end. */
async function checkEnded(
	request: Request,
	key: string,
	id: string,
	benefits: Array<string>,
	products: Array<string>,
): Promise<KeyAnswer> {
	const ended = await request<PolarKey>(`${KEYS}/${encodeURIComponent(id)}`);
	// Polar has no such key left, or it has a new text, since the customer replaced it.
	if (ended === undefined || textOf(ended?.key, "key") !== key) {
		return { state: "invalid" };
	}
	if (
		textOf(ended?.status, "status") === "disabled" ||
		!benefits.includes(textOf(ended?.benefit_id, "benefit_id"))
	) {
		return { state: "invalid" };
	}
	const paid = await newestPaidYear(request, textOf(ended?.customer_id, "customer_id"), products);
	// With its subscription still running, the key was refused because its seat was taken away.
	return paid && !RUNNING.has(subscriptionOf(paid).status)
		? {
				state: "valid",
				updatesUntil: yearAfter(timeOf(paid.created_at, "created_at")),
				expiresAt: null,
			}
		: { state: "invalid" };
}

/**
 * A key source that asks Polar about each key, through `ask`, which is `fetch` but in a test. It
 * remembers each good key's id in `known`, to ask about it once it's refused. When it can't, it calls
 * `cantRemember` and the key still counts.
 */
export function polarKeys(
	settings: PolarSettings,
	known: KnownKeys,
	cantRemember: (error: unknown) => void,
	ask: typeof fetch = fetch,
): KeySource {
	return {
		async check(key): Promise<KeyAnswer> {
			const token = setting(settings, "POLAR_TOKEN");
			const organization = setting(settings, "POLAR_ORGANIZATION_ID");
			const benefits = idsIn(settings, "POLAR_BENEFIT_IDS");
			const products = idsIn(settings, "POLAR_PRODUCT_IDS");
			const base = baseUrl(setting(settings, "POLAR_URL"));

			const stop = new AbortController();
			const request: Request = async <T>(
				path: string,
				body?: { key: string; organization_id: string },
			) => {
				const response = await ask(new URL(path, base), {
					method: body ? "POST" : "GET",
					headers: {
						authorization: `Bearer ${token}`,
						...(body && { "content-type": "application/json" }),
					},
					...(body && { body: JSON.stringify(body) }),
					signal: stop.signal,
				});
				if (response.status === STATUS.notFound) {
					return undefined;
				}
				if (response.status !== STATUS.ok) {
					throw new Error(`Polar answered ${response.status}`);
				}
				// The body can hold the key, and a parser's error quotes the body.
				return (await response.json().catch(() => {
					throw new Error("Polar's answer isn't JSON");
				})) as Answer<T>;
			};
			const timer = setTimeout(() => stop.abort(), TIMEOUT_SECONDS * 1000);
			try {
				const good = await request<PolarKey>(VALIDATE, { key, organization_id: organization });
				if (good === undefined) {
					const id = await known.idOf(key);
					return id === undefined
						? { state: "invalid" }
						: await checkEnded(request, key, id, benefits, products);
				}
				const id = textOf(good?.id, "id");
				const expires = good?.expires_at ?? null;
				// A key for another product of the organization is good at Polar, and opens nothing here.
				if (typeof good?.benefit_id !== "string" || !benefits.includes(good.benefit_id)) {
					return { state: "invalid" };
				}
				const expiresAt = expires === null ? null : timeOf(expires, "expires_at");
				await known.remember(key, id).catch(cantRemember);
				return { state: "valid", updatesUntil: null, expiresAt };
			} catch (error) {
				if (stop.signal.aborted) {
					throw new Error(`Polar didn't answer in ${TIMEOUT_SECONDS} seconds`, { cause: error });
				}
				throw error;
			} finally {
				clearTimeout(timer);
			}
		},
	};
}
