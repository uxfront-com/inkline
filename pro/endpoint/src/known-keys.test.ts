/** The ids of the keys seen good, in a bucket held in memory. */
import { describe, expect, it } from "vitest";

import { hashKey } from "./cached-keys.ts";
import type { Bucket } from "./known-keys.ts";
import { knownKeys } from "./known-keys.ts";

const KEY = "INKPRO-0000-TEST-KEY";

function setup(stored: Map<string, string> = new Map()) {
	const bucket: Bucket = {
		async get(path) {
			const content = stored.get(path);
			const file = new Response(content);
			return content !== undefined && file.body
				? { body: file.body, json: async <T>() => (await file.json()) as T }
				: null;
		},
		async put(path, content) {
			stored.set(path, content);
		},
	};
	return { stored, known: knownKeys(bucket) };
}

describe("knownKeys", () => {
	it("gives back the id of a key it remembers, and nothing for another", async () => {
		const { known } = setup();
		await known.remember(KEY, "license-test");
		expect(await known.idOf(KEY)).toBe("license-test");
		expect(await known.idOf(KEY.toLowerCase())).toBeUndefined();
	});

	it("keeps the key's SHA-256 and its id, apart from the items, and never the key", async () => {
		const { stored, known } = setup();
		await known.remember(KEY, "license-test");
		expect([...stored]).toEqual([[`keys/${await hashKey(KEY)}.json`, '{"id":"license-test"}']]);
	});

	it.each(["<html>", "null", "{}", '{"id":7}', ""])(
		"can't tell from a file that holds %j",
		async (content) => {
			const { known } = setup(new Map([[`keys/${await hashKey(KEY)}.json`, content]]));
			await expect(known.idOf(KEY)).rejects.toThrow();
		},
	);
});
