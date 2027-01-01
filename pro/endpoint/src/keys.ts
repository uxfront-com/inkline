/** A key that gets something, with the dates that decide what. Each is in milliseconds since 1970. */
export interface ValidKey {
	state: "valid";
	/** When its updates ended, or `null` while its subscription runs and it gets every version. */
	updatesUntil: number | null;
	/** When it stops working, for a key with an end date. A subscription's key has no such date. */
	expiresAt: number | null;
}

/**
 * `invalid` covers a mistyped and an expired key, and a revoked one with no paid year, since a source
 * can't always tell them apart.
 */
export type KeyAnswer = ValidKey | { state: "invalid" };

/** Where license keys come from. A second source is one more file that implements this. */
export interface KeySource {
	/** What the source knows of `key`. It throws when it can't tell. */
	check(key: string): Promise<KeyAnswer>;
}
