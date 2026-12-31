/**
 * The keys Polar issues. Polar answers 200 for a key that's good and one 404 for a mistyped, revoked
 * or expired one. Anything else, like a 429, a 5xx or no answer in time, means it can't tell.
 *
 * No error here repeats the key or the token.
 */
import type { KeyAnswer, KeySource } from "./keys.ts";

/** The Worker's settings for Polar. Polar's address is a plain variable, and the rest are secrets. */
export interface PolarSettings {
	/** An organization token with the `license_keys:write` scope. */
	POLAR_TOKEN?: string;
	/** Polar's address: `https://api.polar.sh`, or `https://sandbox-api.polar.sh` for the sandbox. */
	POLAR_URL?: string;
	POLAR_ORGANIZATION_ID?: string;
	/** The benefits whose keys open Inkline Pro, with commas between them. A renewal's is one more. */
	POLAR_BENEFIT_IDS?: string;
}

export const TIMEOUT_SECONDS = 5;
const VALIDATE = "v1/license-keys/validate";
const STATUS = { ok: 200, notFound: 404 };

/** The part of Polar's answer for a key that's good that the endpoint reads. */
interface ValidatedKey {
	benefit_id: string;
	created_at: string;
	expires_at: string | null;
}

/** The value of a setting, which every request needs. */
function setting(settings: PolarSettings, name: keyof PolarSettings): string {
	const value = settings[name]?.trim();
	if (!value) {
		throw new Error(`${name} isn't set`);
	}
	return value;
}

function validateUrl(address: string): URL {
	if (!URL.canParse(address)) {
		throw new Error("POLAR_URL isn't an address");
	}
	const url = new URL(address);
	url.pathname = `${url.pathname.replace(/\/+$/, "")}/${VALIDATE}`;
	return url;
}

function timeOf(date: unknown, field: string): number {
	const time = typeof date === "string" ? Date.parse(date) : Number.NaN;
	if (Number.isNaN(time)) {
		throw new TypeError(`Polar's answer has no date in ${field}`);
	}
	return time;
}

/** A key source that asks Polar about each key, through `ask`, which is `fetch` but in a test. */
export function polarKeys(settings: PolarSettings, ask: typeof fetch = fetch): KeySource {
	return {
		async check(key): Promise<KeyAnswer> {
			const token = setting(settings, "POLAR_TOKEN");
			const organization = setting(settings, "POLAR_ORGANIZATION_ID");
			const benefits = setting(settings, "POLAR_BENEFIT_IDS").split(/[\s,]+/);
			const url = validateUrl(setting(settings, "POLAR_URL"));

			const stop = new AbortController();
			const timer = setTimeout(() => stop.abort(), TIMEOUT_SECONDS * 1000);
			try {
				const response = await ask(url, {
					method: "POST",
					headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
					body: JSON.stringify({ key, organization_id: organization }),
					signal: stop.signal,
				});
				if (response.status === STATUS.notFound) {
					return { state: "invalid" };
				}
				if (response.status !== STATUS.ok) {
					throw new Error(`Polar answered ${response.status}`);
				}
				// The body holds the key, and a parser's error quotes the body.
				const validated = (await response.json().catch(() => {
					throw new Error("Polar's answer isn't JSON");
				})) as Partial<ValidatedKey> | null;
				const createdAt = timeOf(validated?.created_at, "created_at");
				const expires = validated?.expires_at ?? null;
				// A key for another product of the organization is good at Polar, and opens nothing here.
				return typeof validated?.benefit_id === "string" && benefits.includes(validated.benefit_id)
					? {
							state: "valid",
							createdAt,
							expiresAt: expires === null ? null : timeOf(expires, "expires_at"),
						}
					: { state: "invalid" };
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
