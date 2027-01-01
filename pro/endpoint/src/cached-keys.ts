/**
 * A key source that keeps another one's answers for a good key for a while. So a buyer with a recent
 * answer doesn't notice a short outage of the source, and a revoked key keeps working until its answer
 * runs out. A refusal is never kept, so a new key works at once. Neither is an answer for a key whose
 * updates ended, so someone who pays late gets the new versions at the next try.
 */
import type { KeySource, ValidKey } from "./keys.ts";

/** How long a good key's answer is kept, which is also how long a revoked key can keep working. */
export const KEPT_HOURS = 1;
const HOUR = 60 * 60 * 1000;

/** An answer, and the time it's kept until, in milliseconds since 1970. */
export interface KeptAnswer {
	answer: ValidKey;
	until: number;
}

/** Where the answers are kept, each under its key's hash. */
export interface KeyCache {
	get(hash: string): Promise<KeptAnswer | undefined>;
	/** Keeps an answer for `seconds`. The cache may drop it sooner. */
	put(hash: string, kept: KeptAnswer, seconds: number): Promise<void>;
}

/** What the cache holds in place of a key: its SHA-256, in hex. */
export async function hashKey(key: string): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
	return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function cachedKeys(source: KeySource, cache: KeyCache, now: () => number): KeySource {
	return {
		async check(key) {
			const hash = await hashKey(key);
			const kept = await cache.get(hash);
			if (kept && now() < kept.until) {
				return kept.answer;
			}
			const answer = await source.check(key);
			if (answer.state === "valid" && answer.updatesUntil === null) {
				const asked = now();
				const until = Math.min(asked + KEPT_HOURS * HOUR, answer.expiresAt ?? Infinity);
				if (until > asked) {
					await cache.put(hash, { answer, until }, Math.ceil((until - asked) / 1000));
				}
			}
			return answer;
		},
	};
}
