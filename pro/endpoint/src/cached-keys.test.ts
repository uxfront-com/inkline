/** The cache of keys, with a clock the tests move and a cache held in memory. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import type { KeptAnswer, KeyCache } from "./cached-keys.ts";
import { cachedKeys, hashKey, KEPT_HOURS } from "./cached-keys.ts";
import type { KeyAnswer, KeySource } from "./keys.ts";

const KEY = "INKPRO-0000-TEST-KEY";
const MINUTE = 60 * 1000;
const START = Date.parse("2026-06-01T12:00:00Z");
const VALID: KeyAnswer = { state: "valid", updatesUntil: null, expiresAt: null };

/** A key source, a cache and a clock, each of which a test can change. */
function setup(first: KeyAnswer = VALID) {
	const state = { answer: first as KeyAnswer | Error, now: START, asked: 0 };
	const kept = new Map<string, { kept: KeptAnswer; seconds: number }>();
	const source: KeySource = {
		async check() {
			state.asked++;
			if (state.answer instanceof Error) {
				throw state.answer;
			}
			return state.answer;
		},
	};
	const cache: KeyCache = {
		get: async (hash) => kept.get(hash)?.kept,
		async put(hash, answer, seconds) {
			kept.set(hash, { kept: answer, seconds });
		},
	};
	return { state, kept, keys: cachedKeys(source, cache, () => state.now) };
}

describe("cachedKeys", () => {
	it("keeps a key that was revoked working at 59 minutes, and refuses it at 61", async () => {
		const { state, keys } = setup();
		expect(await keys.check(KEY)).toEqual(VALID);
		state.answer = { state: "invalid" };

		state.now = START + 59 * MINUTE;
		expect(await keys.check(KEY)).toEqual(VALID);
		expect(state.asked).toBe(1);

		state.now = START + 61 * MINUTE;
		expect(await keys.check(KEY)).toEqual({ state: "invalid" });
		expect(state.asked).toBe(2);
	});

	it("asks again at the hour itself, and counts the hour from the first answer", async () => {
		const { state, keys } = setup();
		await keys.check(KEY);
		state.now = START + 30 * MINUTE;
		await keys.check(KEY);
		state.now = START + 60 * MINUTE - 1;
		await keys.check(KEY);
		expect(state.asked).toBe(1);
		state.now = START + 60 * MINUTE;
		await keys.check(KEY);
		expect(state.asked).toBe(2);
	});

	it("asks about a refusal again at once, so a new key works at once", async () => {
		const { state, kept, keys } = setup({ state: "invalid" });
		expect(await keys.check(KEY)).toEqual({ state: "invalid" });
		expect(kept.size).toBe(0);
		state.answer = VALID;
		expect(await keys.check(KEY)).toEqual(VALID);
		expect(state.asked).toBe(2);
	});

	it("keeps nothing for a key whose updates ended, so a late payment counts at once", async () => {
		const ended: KeyAnswer = { ...VALID, updatesUntil: START - MINUTE };
		const { state, kept, keys } = setup(ended);
		expect(await keys.check(KEY)).toEqual(ended);
		expect(kept.size).toBe(0);
		state.answer = VALID;
		expect(await keys.check(KEY)).toEqual(VALID);
		expect(state.asked).toBe(2);
	});

	it("keeps a trial key only until it expires", async () => {
		const trial: KeyAnswer = { ...VALID, expiresAt: START + 10 * MINUTE };
		const { state, kept, keys } = setup(trial);
		await keys.check(KEY);
		expect([...kept.values()][0]).toEqual({
			kept: { answer: trial, until: START + 10 * MINUTE },
			seconds: 10 * 60,
		});
		state.answer = { state: "invalid" };
		state.now = START + 10 * MINUTE - 1;
		expect(await keys.check(KEY)).toEqual(trial);
		state.now = START + 10 * MINUTE;
		expect(await keys.check(KEY)).toEqual({ state: "invalid" });
	});

	it("keeps nothing for a key that has expired already", async () => {
		const { kept, keys } = setup({ ...VALID, expiresAt: START });
		expect((await keys.check(KEY)).state).toBe("valid");
		expect(kept.size).toBe(0);
	});

	it("covers an outage with a kept answer, and not after it has run out", async () => {
		const { state, keys } = setup();
		await keys.check(KEY);
		state.answer = new Error("Polar answered 500");
		state.now = START + 59 * MINUTE;
		expect(await keys.check(KEY)).toEqual(VALID);
		state.now = START + 61 * MINUTE;
		await expect(keys.check(KEY)).rejects.toThrow("Polar answered 500");
		await expect(keys.check("another")).rejects.toThrow("Polar answered 500");
	});

	it("keeps each key apart", async () => {
		const { state, keys } = setup();
		await keys.check(KEY);
		state.answer = { state: "invalid" };
		expect(await keys.check(`${KEY}!`)).toEqual({ state: "invalid" });
		expect(await keys.check(KEY.toLowerCase())).toEqual({ state: "invalid" });
		expect(await keys.check(KEY)).toEqual(VALID);
	});

	it("answers many requests for one key at once", async () => {
		const { state, keys } = setup();
		const answers = await Promise.all(Array.from({ length: 20 }, () => keys.check(KEY)));
		expect(answers).toEqual(Array.from({ length: 20 }, () => VALID));
		const asked = state.asked;
		await keys.check(KEY);
		expect(state.asked).toBe(asked);
	});

	it("stores the key's SHA-256, and never the key", async () => {
		const { kept, keys } = setup();
		await keys.check(KEY);
		expect([...kept.keys()]).toEqual([await hashKey(KEY)]);
		expect(await hashKey(KEY)).toMatch(/^[0-9a-f]{64}$/);
		expect(JSON.stringify([...kept])).not.toContain(KEY);
	});

	it("keeps an answer for the time the README states", () => {
		const readme = readFileSync(join(import.meta.dirname, "../README.md"), "utf8");
		const stated = [...readme.matchAll(/\bup to (one|\d+) hours?\b/g)].map(([, hours]) =>
			hours === "one" ? 1 : Number(hours),
		);
		expect(stated.length).toBeGreaterThan(0);
		expect(new Set(stated)).toEqual(new Set([KEPT_HOURS]));
	});
});
