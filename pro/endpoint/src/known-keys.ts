/**
 * The id at Polar of each key that was good once, kept in the bucket for good. Polar can't look a key
 * up by its text once it's revoked, and it can by its id.
 */
import { hashKey } from "./cached-keys.ts";
import type { Files } from "./routes.ts";

/** The part of the R2 bucket that holds the ids. */
export interface Bucket extends Files {
	put(path: string, content: string): Promise<void>;
}

export interface KnownKeys {
	/** The id of a key that was good once, or nothing for any other. It throws when it can't tell. */
	idOf(key: string): Promise<string | undefined>;
	remember(key: string, id: string): Promise<void>;
}

/** Where the bucket keeps a key's id: under its SHA-256, and apart from the items in `r/`. */
async function pathOf(key: string): Promise<string> {
	return `keys/${await hashKey(key)}.json`;
}

export function knownKeys(bucket: Bucket): KnownKeys {
	return {
		async idOf(key) {
			const file = await bucket.get(await pathOf(key));
			if (!file) {
				return undefined;
			}
			const known = await file.json<{ id?: unknown } | null>();
			if (typeof known?.id !== "string") {
				throw new TypeError("a remembered key has no id");
			}
			return known.id;
		},
		async remember(key, id) {
			await bucket.put(await pathOf(key), JSON.stringify({ id }));
		},
	};
}
