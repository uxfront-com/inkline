/** The order `release:upload` writes in, on a bucket that can fail. */
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { temporaryFolder, writeFiles } from "./local.ts";
import type { Store, Upload } from "./upload.ts";
import { upload } from "./upload.ts";

const LISTS = ["r/react/releases.json", "r/vue/releases.json"];
const ITEMS = [
	"r/react/1.0.0/data-table.json",
	"r/react/1.0.0/kanban.json",
	"r/vue/1.1.0/data-table.json",
	"r/vue/1.1.0/kanban.json",
];

/** A folder laid out as `pro/` is, with two items for React 1.0.0 and for Vue 1.1.0. */
function built(): string {
	const folder = temporaryFolder();
	for (const [framework, version] of [
		["react", "1.0.0"],
		["vue", "1.1.0"],
	]) {
		writeFiles(folder, {
			[`${framework}/package.json`]: JSON.stringify({ version }),
			...Object.fromEntries(
				["data-table", "kanban"].map((name) => [
					`components/dist/registry/${framework}/${name}.json`,
					JSON.stringify({ name }),
				]),
			),
		});
	}
	return folder;
}

/** A bucket in memory, which records each write and fails the one at `failsAt`. */
function bucket(failsAt?: number) {
	const files = new Map<string, Buffer>();
	const writes: Array<Array<string>> = [];
	const store: Store = {
		name: "local",
		read: (key) => files.get(key),
		write(uploads: Array<Upload>) {
			if (writes.push(uploads.map(({ key }) => key)) === failsAt) {
				throw new Error("The bucket is gone");
			}
			for (const { key, file } of uploads) {
				files.set(key, readFileSync(file));
			}
		},
	};
	return { files, writes, store };
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe("upload", () => {
	it("writes every item before any list", () => {
		vi.spyOn(console, "log").mockImplementation(() => {});
		const { writes, store } = bucket();
		upload(built(), store, temporaryFolder());
		expect(writes).toEqual([ITEMS, LISTS]);
	});

	it("names no version in a list when its items didn't go in, so the next upload starts over", () => {
		vi.spyOn(console, "log").mockImplementation(() => {});
		const { files, writes, store } = bucket(1);
		const folder = built();
		expect(() => upload(folder, store, temporaryFolder())).toThrow("The bucket is gone");
		expect(writes).toEqual([ITEMS]);
		expect([...files.keys()]).toEqual([]);

		upload(folder, store, temporaryFolder());
		expect([...files.keys()]).toEqual([...ITEMS, ...LISTS]);
	});

	it("leaves a bucket whose lists didn't go in ready for the same upload", () => {
		vi.spyOn(console, "log").mockImplementation(() => {});
		const { files, store } = bucket(2);
		const folder = built();
		expect(() => upload(folder, store, temporaryFolder())).toThrow("The bucket is gone");
		expect([...files.keys()]).toEqual(ITEMS);

		upload(folder, store, temporaryFolder());
		expect([...files.keys()]).toEqual([...ITEMS, ...LISTS]);
	});
});
