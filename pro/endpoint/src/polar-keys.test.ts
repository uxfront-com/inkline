/** The Polar key source, with a stand-in for Polar's API. No test calls Polar. */
import { afterEach, describe, expect, it, vi } from "vitest";

import type { PolarSettings } from "./polar-keys.ts";
import { polarKeys, TIMEOUT_SECONDS } from "./polar-keys.ts";

const KEY = "INKPRO-0000-TEST-KEY";
const SETTINGS: PolarSettings = {
	POLAR_TOKEN: "polar_oat_test",
	POLAR_URL: "https://polar.example",
	POLAR_ORGANIZATION_ID: "organization-test",
	POLAR_BENEFIT_IDS: "benefit-pro, benefit-renewal",
};
const VALIDATED = {
	id: "license-test",
	key: KEY,
	status: "granted",
	benefit_id: "benefit-pro",
	created_at: "2026-01-15T10:00:00Z",
	expires_at: null,
};

interface Asked {
	url: string;
	method: string | undefined;
	headers: Record<string, string>;
	body: unknown;
}

/** A stand-in for Polar that gives one answer, and keeps each request it got. */
function polar(answer: () => Response | Promise<Response>) {
	const asked: Array<Asked> = [];
	const ask = (async (url: URL, init: RequestInit) => {
		asked.push({
			url: String(url),
			method: init.method,
			headers: init.headers as Record<string, string>,
			body: JSON.parse(init.body as string),
		});
		return answer();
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
	it("takes a key Polar answers 200 for, with the date it was made", async () => {
		const { asked, ask } = polar(() => Response.json(VALIDATED));
		expect(await polarKeys(SETTINGS, ask).check(KEY)).toEqual({
			state: "valid",
			createdAt: Date.parse("2026-01-15T10:00:00Z"),
			expiresAt: null,
		});
		expect(asked).toEqual([REQUEST]);
	});

	it("takes a renewal's benefit, and a trial key's end date", async () => {
		const trial = {
			...VALIDATED,
			benefit_id: "benefit-renewal",
			expires_at: "2026-02-14T10:00:00Z",
		};
		const { ask } = polar(() => Response.json(trial));
		expect(await polarKeys(SETTINGS, ask).check(KEY)).toMatchObject({
			state: "valid",
			expiresAt: Date.parse("2026-02-14T10:00:00Z"),
		});
	});

	it("refuses a key Polar answers 404 for", async () => {
		const notFound = { error: "ResourceNotFound", detail: "Not found" };
		const { asked, ask } = polar(() => Response.json(notFound, { status: 404 }));
		expect(await polarKeys(SETTINGS, ask).check(KEY)).toEqual({ state: "invalid" });
		expect(asked).toEqual([REQUEST]);
	});

	it.each(["benefit-other", "benefit", "benefit-pro, benefit-renewal", "", undefined, 7])(
		"refuses a key that's good for another product's benefit: %j",
		async (benefit) => {
			const { asked, ask } = polar(() => Response.json({ ...VALIDATED, benefit_id: benefit }));
			expect(await polarKeys(SETTINGS, ask).check(KEY)).toEqual({ state: "invalid" });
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
		await expect(polarKeys(SETTINGS, ask).check(KEY)).rejects.toThrow(new Error(message));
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
		const checked = polarKeys(SETTINGS, ask).check(KEY);
		const failed = expect(checked).rejects.toThrow("Polar didn't answer in 5 seconds");
		await vi.advanceTimersByTimeAsync(TIMEOUT_SECONDS * 1000 - 1);
		expect(stopped).toBe(false);
		await vi.advanceTimersByTimeAsync(1);
		await failed;
	});

	it("leaves no timer running after an answer", async () => {
		vi.useFakeTimers();
		const { ask } = polar(() => Response.json(VALIDATED));
		await polarKeys(SETTINGS, ask).check(KEY);
		expect(vi.getTimerCount()).toBe(0);
	});

	it("can't tell when the request fails", async () => {
		const { ask } = polar(() => {
			throw new TypeError("fetch failed");
		});
		await expect(polarKeys(SETTINGS, ask).check(KEY)).rejects.toThrow("fetch failed");
	});

	it.each([
		["a page", "<!doctype html>"],
		["half an answer, which holds the key", `{"key":"${KEY}","benefit_id":"benefit-pro","cre`],
	])("can't tell from %s, and repeats none of it", async (_name, body) => {
		const { ask } = polar(() => new Response(body));
		await expect(polarKeys(SETTINGS, ask).check(KEY)).rejects.toThrow(
			new Error("Polar's answer isn't JSON"),
		);
	});

	it.each([
		["no date", { ...VALIDATED, created_at: undefined }, "created_at"],
		["a date that isn't one", { ...VALIDATED, created_at: "soon" }, "created_at"],
		["a number for a date", { ...VALIDATED, created_at: 1_700_000_000 }, "created_at"],
		["an end date that isn't one", { ...VALIDATED, expires_at: "never" }, "expires_at"],
		["null", null, "created_at"],
		["a list", [], "created_at"],
	])("can't tell from an answer with %s", async (_name, body, field) => {
		const { ask } = polar(() => Response.json(body));
		await expect(polarKeys(SETTINGS, ask).check(KEY)).rejects.toThrow(
			`Polar's answer has no date in ${field}`,
		);
	});

	it.each(["POLAR_TOKEN", "POLAR_URL", "POLAR_ORGANIZATION_ID", "POLAR_BENEFIT_IDS"] as const)(
		"asks nothing without %s",
		async (name) => {
			const { asked, ask } = polar(() => Response.json(VALIDATED));
			for (const value of [undefined, "", "  "]) {
				const keys = polarKeys({ ...SETTINGS, [name]: value }, ask);
				await expect(keys.check(KEY)).rejects.toThrow(`${name} isn't set`);
			}
			expect(asked).toEqual([]);
		},
	);

	it("asks nothing when Polar's address isn't one, and takes one with a path", async () => {
		const { asked, ask } = polar(() => Response.json(VALIDATED));
		const broken = polarKeys({ ...SETTINGS, POLAR_URL: "polar" }, ask);
		await expect(broken.check(KEY)).rejects.toThrow("POLAR_URL isn't an address");
		expect(asked).toEqual([]);
		await polarKeys({ ...SETTINGS, POLAR_URL: "https://sandbox.example/api/" }, ask).check(KEY);
		expect(asked[0]?.url).toBe("https://sandbox.example/api/v1/license-keys/validate");
	});

	it("names neither the key nor the token in any error", async () => {
		const answers = [
			() => new Response(KEY, { status: 500 }),
			() => new Response(`{"key":"${KEY}"`),
			() => Response.json({ key: KEY, created_at: KEY }),
		];
		for (const answer of answers) {
			const failed = await polarKeys(SETTINGS, polar(answer).ask)
				.check(KEY)
				.catch((error: unknown) => error);
			expect(failed).toBeInstanceOf(Error);
			expect((failed as Error).message).not.toMatch(/INKPRO|polar_oat/);
		}
	});
});
