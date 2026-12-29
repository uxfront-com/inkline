/** A key that's good, with the dates that decide what it gets. Each is in milliseconds since 1970. */
export interface ValidKey {
	state: "valid";
	/** When the key was made, which starts its year of updates. */
	createdAt: number;
	/** When it stops working, for a trial key. A paid key has no such date. */
	expiresAt: number | null;
}

/** A source can't tell a mistyped key from a revoked or an expired one, so all three are `invalid`. */
export type KeyAnswer = ValidKey | { state: "invalid" };

/** Where license keys come from. A second source is one more file that implements this. */
export interface KeySource {
	/** What the source knows of `key`. It throws when it can't tell. */
	check(key: string): Promise<KeyAnswer>;
}
