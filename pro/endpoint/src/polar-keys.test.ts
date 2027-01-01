/** The Polar key source, with a stand-in for Polar's API. No test calls Polar. */
import { afterEach, describe, expect, it, vi } from "vitest";

import { cachedKeys } from "./cached-keys.ts";
import type { KeySource } from "./keys.ts";
import type { KnownKeys } from "./known-keys.ts";
import type { PolarSettings } from "./polar-keys.ts";
import { polarKeys, TIMEOUT_SECONDS } from "./polar-keys.ts";

const KEY = "INKPRO-0000-TEST-KEY";
const SETTINGS: PolarSettings = {
	POLAR_TOKEN: "polar_oat_test",
	POLAR_URL: "https://polar.example",
	POLAR_ORGANIZATION_ID: "organization-test",
	POLAR_BENEFIT_IDS: "benefit-pro, benefit-second",
	POLAR_PRODUCT_IDS: "product-pro, product-second",
};
const VALIDATED = {
	id: "license-test",
	key: KEY,
	status: "granted",
	benefit_id: "benefit-pro",
	customer_id: "customer-test",
	created_at: "2026-01-15T10:00:00Z",
	expires_at: null,
};
const ignore = () => {};
const GOOD = { state: "valid", updatesUntil: null, expiresAt: null };
const INVALID = { state: "invalid" };

/** The ids the endpoint remembers, in memory. */
function remembered(ids: Record<string, string> = {}): KnownKeys & { ids: Record<string, string> } {
	return {
		ids,
		idOf: async (key) => ids[key],
		async remember(key, id) {
			ids[key] = id;
		},
	};
}

/** The key source with nothing remembered, for what the first request alone decides. */
function sourceOf(ask: typeof fetch, settings = SETTINGS): KeySource {
	return polarKeys(settings, remembered(), ignore, ask);
}

interface Asked {
	url: string;
	method: string | undefined;
	headers: Record<string, string>;
	body: unknown;
}

/** A stand-in for Polar that gives one answer, and keeps each request it got. */
function polar(answer: (url: URL) => Response | Promise<Response>) {
	const asked: Array<Asked> = [];
	const ask = (async (url: URL, init: RequestInit) => {
		asked.push({
			url: String(url),
			method: init.method,
			headers: init.headers as Record<string, string>,
			...(init.body !== undefined && { body: JSON.parse(init.body as string) as unknown }),
		} as Asked);
		return answer(url);
	}) as typeof fetch;
	return { asked, ask };
}

const REQUEST: Asked = {
	url: "https://polar.example/v1/license-keys/validate",
	method: "POST",
	headers: { authorization: "Bearer polar_oat_test", "content-type": "application/json" },
	body: { key: KEY, organization_id: "organization-test" },
};

afterEach(() => {
	vi.useRealTimers();
});

describe("polarKeys", () => {
	it("takes a key Polar answers 200 for, with no end, however old it is", async () => {
		const { asked, ask } = polar(() => Response.json(VALIDATED));
		expect(await sourceOf(ask).check(KEY)).toEqual(GOOD);
		expect(asked).toEqual([REQUEST]);
	});

	it("takes the second benefit, and a key's end date", async () => {
		const trial = {
			...VALIDATED,
			benefit_id: "benefit-second",
			expires_at: "2026-02-14T10:00:00Z",
		};
		const { ask } = polar(() => Response.json(trial));
		expect(await sourceOf(ask).check(KEY)).toMatchObject({
			state: "valid",
			expiresAt: Date.parse("2026-02-14T10:00:00Z"),
		});
	});

	it("refuses a key Polar answers 404 for", async () => {
		const notFound = { error: "ResourceNotFound", detail: "Not found" };
		const { asked, ask } = polar(() => Response.json(notFound, { status: 404 }));
		expect(await sourceOf(ask).check(KEY)).toEqual({ state: "invalid" });
		expect(asked).toEqual([REQUEST]);
	});

	it.each(["benefit-other", "benefit", "benefit-pro, benefit-second", "", undefined, 7])(
		"refuses a key that's good for another product's benefit: %j",
		async (benefit) => {
			const { asked, ask } = polar(() => Response.json({ ...VALIDATED, benefit_id: benefit }));
			expect(await sourceOf(ask).check(KEY)).toEqual({ state: "invalid" });
			expect(asked).toEqual([REQUEST]);
		},
	);

	it.each([
		[429, "Polar answered 429"],
		[500, "Polar answered 500"],
		[401, "Polar answered 401"],
		[403, "Polar answered 403"],
		[422, "Polar answered 422"],
		[204, "Polar answered 204"],
	])("can't tell on a %i, and never calls the key invalid", async (status, message) => {
		const body = status === 204 ? null : JSON.stringify({ detail: KEY });
		const { ask } = polar(() => new Response(body, { status }));
		await expect(sourceOf(ask).check(KEY)).rejects.toThrow(new Error(message));
	});

	it(`gives up after ${TIMEOUT_SECONDS} seconds, and not before`, async () => {
		vi.useFakeTimers();
		let stopped = false;
		const ask = ((_url: URL, { signal }: RequestInit) =>
			new Promise((_done, reject) => {
				signal?.addEventListener("abort", () => {
					stopped = true;
					reject(signal.reason as Error);
				});
			})) as typeof fetch;
		const checked = sourceOf(ask).check(KEY);
		const failed = expect(checked).rejects.toThrow("Polar didn't answer in 5 seconds");
		await vi.advanceTimersByTimeAsync(TIMEOUT_SECONDS * 1000 - 1);
		expect(stopped).toBe(false);
		await vi.advanceTimersByTimeAsync(1);
		await failed;
	});

	it("leaves no timer running after an answer", async () => {
		vi.useFakeTimers();
		const { ask } = polar(() => Response.json(VALIDATED));
		await sourceOf(ask).check(KEY);
		expect(vi.getTimerCount()).toBe(0);
	});

	it("can't tell when the request fails", async () => {
		const { ask } = polar(() => {
			throw new TypeError("fetch failed");
		});
		await expect(sourceOf(ask).check(KEY)).rejects.toThrow("fetch failed");
	});

	it.each([
		["a page", "<!doctype html>"],
		["half an answer, which holds the key", `{"key":"${KEY}","benefit_id":"benefit-pro","cre`],
	])("can't tell from %s, and repeats none of it", async (_name, body) => {
		const { ask } = polar(() => new Response(body));
		await expect(sourceOf(ask).check(KEY)).rejects.toThrow(new Error("Polar's answer isn't JSON"));
	});

	it.each([
		["no id", { ...VALIDATED, id: undefined }, "text in id"],
		["an empty id", { ...VALIDATED, id: "" }, "text in id"],
		["an end date that isn't one", { ...VALIDATED, expires_at: "never" }, "date in expires_at"],
		["a number for a date", { ...VALIDATED, expires_at: 1_700_000_000 }, "date in expires_at"],
		["null", null, "text in id"],
		["a list", [], "text in id"],
	])("can't tell from an answer with %s", async (_name, body, field) => {
		const { ask } = polar(() => Response.json(body));
		await expect(sourceOf(ask).check(KEY)).rejects.toThrow(`Polar's answer has no ${field}`);
	});

	it.each([
		"POLAR_TOKEN",
		"POLAR_URL",
		"POLAR_ORGANIZATION_ID",
		"POLAR_BENEFIT_IDS",
		"POLAR_PRODUCT_IDS",
	] as const)("asks nothing without %s", async (name) => {
		const { asked, ask } = polar(() => Response.json(VALIDATED));
		for (const value of [undefined, "", "  "]) {
			const keys = sourceOf(ask, { ...SETTINGS, [name]: value });
			await expect(keys.check(KEY)).rejects.toThrow(`${name} isn't set`);
		}
		expect(asked).toEqual([]);
	});

	it.each(["POLAR_BENEFIT_IDS", "POLAR_PRODUCT_IDS"] as const)(
		"asks nothing when %s holds commas alone, since any product would then do",
		async (name) => {
			const { asked, ask } = polar(() => Response.json(VALIDATED));
			const keys = sourceOf(ask, { ...SETTINGS, [name]: " , " });
			await expect(keys.check(KEY)).rejects.toThrow(`${name} isn't set`);
			expect(asked).toEqual([]);
		},
	);

	it("asks nothing when Polar's address isn't one, and takes one with a path", async () => {
		const { asked, ask } = polar(() => Response.json(VALIDATED));
		const broken = sourceOf(ask, { ...SETTINGS, POLAR_URL: "polar" });
		await expect(broken.check(KEY)).rejects.toThrow("POLAR_URL isn't an address");
		expect(asked).toEqual([]);
		await sourceOf(ask, { ...SETTINGS, POLAR_URL: "https://sandbox.example/api/" }).check(KEY);
		expect(asked[0]?.url).toBe("https://sandbox.example/api/v1/license-keys/validate");
	});

	it("names neither the key nor the token in any error", async () => {
		const answers = [
			() => new Response(KEY, { status: 500 }),
			() => new Response(`{"key":"${KEY}"`),
			() => Response.json({ key: KEY, benefit_id: KEY, expires_at: KEY }),
		];
		for (const answer of answers) {
			const failed = await sourceOf(polar(answer).ask)
				.check(KEY)
				.catch((error: unknown) => error);
			expect(failed).toBeInstanceOf(Error);
			expect((failed as Error).message).not.toMatch(/INKPRO|polar_oat/);
		}
	});
});

/** One of the customer's orders, which paid for a year from 2027-03-01 when nothing is changed. */
function order(
	changes: Record<string, string | null | undefined> = {},
	subscription: Record<string, string> = {},
) {
	return {
		status: "paid",
		billing_reason: "subscription_create",
		created_at: "2027-03-01T10:00:00Z",
		subscription: { status: "canceled", trial_end: null, ...subscription },
		...changes,
	};
}

const page = (items: Array<unknown>, pages = 1) => ({ items, pagination: { max_page: pages } });
const notFound = () => Response.json({ error: "ResourceNotFound" }, { status: 404 });
const endedOn = (date: string) => ({
	state: "valid",
	updatesUntil: Date.parse(date),
	expiresAt: null,
});
const ORDERS_URL =
	"https://polar.example/v1/orders/?customer_id=customer-test&product_id=product-pro&product_id=product-second&sorting=-created_at&limit=100&page=";

interface Answers {
	validate: () => Response | Promise<Response>;
	key: () => Response | Promise<Response>;
	orders: (page: number) => Response | Promise<Response>;
}

/** A Polar that refuses the key, and knows it by its id as revoked, with these orders. */
function ended(orders: Array<unknown>, changes: Partial<Answers> = {}) {
	const answers: Answers = {
		validate: notFound,
		key: () => Response.json({ ...VALIDATED, status: "revoked" }),
		orders: () => Response.json(page(orders)),
		...changes,
	};
	const { asked, ask } = polar(({ pathname, searchParams }) =>
		pathname.endsWith("/validate")
			? answers.validate()
			: pathname.endsWith("/v1/orders/")
				? answers.orders(Number(searchParams.get("page")))
				: answers.key(),
	);
	return {
		asked,
		ask,
		keys: polarKeys(SETTINGS, remembered({ [KEY]: "license/test" }), ignore, ask),
	};
}

describe("a key that was good before", () => {
	it("gets a year from its order when the subscription was canceled, in three requests", async () => {
		const { asked, keys } = ended([order()]);
		expect(await keys.check(KEY)).toEqual(endedOn("2028-03-01T10:00:00Z"));
		const headers = { authorization: "Bearer polar_oat_test" };
		expect(asked).toEqual([
			REQUEST,
			{ url: "https://polar.example/v1/license-keys/license%2Ftest", method: "GET", headers },
			{ url: `${ORDERS_URL}1`, method: "GET", headers },
		]);
	});

	it("gets a year from its last renewal", async () => {
		const renewal = order({
			billing_reason: "subscription_cycle",
			created_at: "2028-03-01T10:00:00Z",
		});
		const { keys } = ended([renewal, order()]);
		expect(await keys.check(KEY)).toEqual(endedOn("2029-03-01T10:00:00Z"));
	});

	it("gets the year before when a renewal's payment failed", async () => {
		const pastDue = { status: "past_due" };
		const unpaid = { status: "pending", billing_reason: "subscription_cycle" };
		const { keys } = ended([
			order({ ...unpaid, created_at: "2028-03-01T10:00:00Z" }, pastDue),
			order({}, pastDue),
		]);
		expect(await keys.check(KEY)).toEqual(endedOn("2028-03-01T10:00:00Z"));
	});

	it("gets no longer year from an added seat", async () => {
		const seat = order({
			billing_reason: "subscription_update",
			created_at: "2027-11-01T10:00:00Z",
		});
		const { keys } = ended([seat, order()]);
		expect(await keys.check(KEY)).toEqual(endedOn("2028-03-01T10:00:00Z"));
	});

	it("loses a renewal that was refunded in full, and keeps one refunded in part", async () => {
		const renewal = { billing_reason: "subscription_cycle", created_at: "2028-03-01T10:00:00Z" };
		const full = ended([order({ ...renewal, status: "refunded" }), order()]);
		expect(await full.keys.check(KEY)).toEqual(endedOn("2028-03-01T10:00:00Z"));
		const part = ended([order({ ...renewal, status: "partially_refunded" }), order()]);
		expect(await part.keys.check(KEY)).toEqual(endedOn("2029-03-01T10:00:00Z"));
	});

	it.each(["subscription_create", "subscription_cycle"])(
		"gets a year from the end of its trial, when Polar calls that order %s",
		async (billing_reason) => {
			const trial = { trial_end: "2027-03-31T10:00:00Z" };
			const paid = order({ billing_reason, created_at: "2027-03-31T10:00:00Z" }, trial);
			const { keys } = ended([paid, order({}, trial)]);
			expect(await keys.check(KEY)).toEqual(endedOn("2028-03-31T10:00:00Z"));
		},
	);

	it("ends a year that started on a leap day on the first of March", async () => {
		const { keys } = ended([order({ created_at: "2028-02-29T12:00:00Z" })]);
		expect(await keys.check(KEY)).toEqual(endedOn("2029-03-01T12:00:00Z"));
	});

	it("finds its paid year behind a page of added seats, and stops there", async () => {
		const seat = order({ billing_reason: "subscription_update" });
		const { asked, keys } = ended([], {
			orders: (number) => Response.json(page([number === 2 ? order() : seat], 3)),
		});
		expect(await keys.check(KEY)).toEqual(endedOn("2028-03-01T10:00:00Z"));
		expect(asked.slice(2).map(({ url }) => url)).toEqual([`${ORDERS_URL}1`, `${ORDERS_URL}2`]);
	});

	it("gets everything at the next try once it's paid for again", async () => {
		let paid = false;
		const { ask } = ended([order()], {
			validate: () => (paid ? Response.json(VALIDATED) : notFound()),
		});
		const known = remembered({ [KEY]: VALIDATED.id });
		const cache = { get: async () => undefined, put: async () => {} };
		const keys = cachedKeys(polarKeys(SETTINGS, known, ignore, ask), cache, Date.now);
		expect(await keys.check(KEY)).toEqual(endedOn("2028-03-01T10:00:00Z"));
		paid = true;
		expect(await keys.check(KEY)).toEqual(GOOD);
	});

	it("is known from the one time it was good", async () => {
		let good = true;
		const { asked, ask } = ended([order()], {
			validate: () => (good ? Response.json(VALIDATED) : notFound()),
		});
		const known = remembered();
		const keys = polarKeys(SETTINGS, known, ignore, ask);
		expect(await keys.check(KEY)).toEqual(GOOD);
		expect(known.ids).toEqual({ [KEY]: "license-test" });
		good = false;
		expect(await keys.check(KEY)).toEqual(endedOn("2028-03-01T10:00:00Z"));
		expect(asked[2]?.url).toBe("https://polar.example/v1/license-keys/license-test");
	});
});

describe("a key with nothing left", () => {
	it("is refused after one request when it was never used", async () => {
		const { asked, ask } = ended([order()]);
		expect(await sourceOf(ask).check(KEY)).toEqual(INVALID);
		expect(asked).toEqual([REQUEST]);
	});

	it.each([
		["a trial that was never paid", [order({}, { trial_end: "2027-03-31T10:00:00Z" })]],
		["a first year refunded in full", [order({ status: "refunded" })]],
		["a seat alone", [order({ billing_reason: "subscription_update" })]],
		["a one-time purchase", [order({ billing_reason: "purchase", subscription: null })]],
		["no order", []],
	])("is refused with %s", async (_name, orders) => {
		const { asked, keys } = ended(orders);
		expect(await keys.check(KEY)).toEqual(INVALID);
		expect(asked).toHaveLength(3);
	});

	it.each(["active", "trialing"])(
		"is refused when its seat was taken away from a subscription that's %s",
		async (status) => {
			const { keys } = ended([order({}, { status })]);
			expect(await keys.check(KEY)).toEqual(INVALID);
		},
	);

	it.each([
		["was replaced", () => Response.json({ ...VALIDATED, key: "INKPRO-0000-NEW-KEY" })],
		["was disabled", () => Response.json({ ...VALIDATED, status: "disabled" })],
		["is another product's", () => Response.json({ ...VALIDATED, benefit_id: "benefit-other" })],
		["is gone from Polar", notFound],
	])("is refused when it %s, with no look at the orders", async (_name, key) => {
		const { asked, keys } = ended([order()], { key });
		expect(await keys.check(KEY)).toEqual(INVALID);
		expect(asked).toHaveLength(2);
	});

	it("is never remembered when it opens nothing here", async () => {
		const known = remembered();
		const { ask } = polar(() => Response.json({ ...VALIDATED, benefit_id: "benefit-other" }));
		await polarKeys(SETTINGS, known, ignore, ask).check(KEY);
		expect(known.ids).toEqual({});
	});
});

describe("when something fails on the way", () => {
	const requests = ["validate", "key", "orders"] as const;

	it.each(requests)("can't tell on a 500 from the %s request", async (name) => {
		const { keys } = ended([order()], { [name]: () => new Response(KEY, { status: 500 }) });
		await expect(keys.check(KEY)).rejects.toThrow(new Error("Polar answered 500"));
	});

	it.each(requests)(
		`gives the %s request what's left of ${TIMEOUT_SECONDS} seconds`,
		async (name) => {
			vi.useFakeTimers();
			const SLOW = 1000;
			const { ask } = ended([order()]);
			const slow = (async (url: URL, init: RequestInit) => {
				const path = url.pathname;
				const asked = path.endsWith("/validate")
					? "validate"
					: path.endsWith("/v1/orders/")
						? "orders"
						: "key";
				await new Promise((done, reject) => {
					init.signal?.addEventListener("abort", () => reject(init.signal?.reason as Error));
					if (asked !== name) {
						setTimeout(done, SLOW);
					}
				});
				return ask(url, init);
			}) as typeof fetch;
			let settled = false;
			const checked = polarKeys(SETTINGS, remembered({ [KEY]: "license-test" }), ignore, slow)
				.check(KEY)
				.finally(() => {
					settled = true;
				});
			const failed = expect(checked).rejects.toThrow("Polar didn't answer in 5 seconds");
			await vi.advanceTimersByTimeAsync(TIMEOUT_SECONDS * 1000 - 1);
			expect(settled).toBe(false);
			await vi.advanceTimersByTimeAsync(1);
			await failed;
			expect(vi.getTimerCount()).toBe(0);
		},
	);

	it.each([
		["a key with no text", { key: () => Response.json({ ...VALIDATED, key: undefined }) }],
		["a key with no status", { key: () => Response.json({ ...VALIDATED, status: undefined }) }],
		["a key with no benefit", { key: () => Response.json({ ...VALIDATED, benefit_id: null }) }],
		["a key with no customer", { key: () => Response.json({ ...VALIDATED, customer_id: null }) }],
		["no key", { key: () => Response.json(null) }],
		["no list", { orders: () => Response.json(null) }],
		["a list with no end", { orders: () => Response.json({ items: [] }) }],
		["a 404 for the orders", { orders: notFound }],
		[
			"an order with no subscription",
			{ orders: () => Response.json(page([order({ subscription: null })])) },
		],
		[
			"an order with no date",
			{ orders: () => Response.json(page([order({ created_at: undefined })])) },
		],
	])("can't tell from %s", async (_name, changes) => {
		const { keys } = ended([], changes);
		await expect(keys.check(KEY)).rejects.toThrow(/^Polar's answer has no /);
	});

	it("can't tell when the remembered id can't be read", async () => {
		const known = { ...remembered(), idOf: () => Promise.reject(new Error("the bucket is down")) };
		const { ask } = ended([order()]);
		await expect(polarKeys(SETTINGS, known, ignore, ask).check(KEY)).rejects.toThrow(
			"the bucket is down",
		);
	});

	it("serves a good key whose id can't be kept, and passes on why", async () => {
		const failures: Array<unknown> = [];
		const known = { ...remembered(), remember: () => Promise.reject(new Error("no space")) };
		const { ask } = polar(() => Response.json(VALIDATED));
		const keys = polarKeys(SETTINGS, known, (error) => failures.push(error), ask);
		expect(await keys.check(KEY)).toEqual(GOOD);
		expect(failures).toEqual([new Error("no space")]);
	});
});
