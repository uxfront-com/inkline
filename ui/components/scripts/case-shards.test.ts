import { deepStrictEqual, notDeepStrictEqual, strictEqual } from "node:assert";
import { test } from "node:test";

import { shardFiles } from "./case-shards.ts";

const TARGETS = ["react", "vue", "svelte", "solid", "angular", "qwik", "astro"];
const CASES = Array.from({ length: 20 }, (_, index) => `test/family/case-${index}/case.test.ts`);

/** Every case on every target, one target after another, as Vitest lists them. */
function specsIn(root: string): Array<{ moduleId: string; target: string }> {
	return TARGETS.flatMap((target) =>
		CASES.map((file) => ({ moduleId: `${root}/${file}`, target })),
	);
}

/** What each of `count` shards runs, as `<target> <file>` lines. */
function shardsOf(root: string, count: number): Array<Array<string>> {
	return Array.from({ length: count }, (_, index) =>
		shardFiles(specsIn(root), root, { index: index + 1, count }).map(
			({ moduleId, target }) => `${target} ${moduleId.slice(root.length + 1)}`,
		),
	);
}

for (const count of [1, 2, 3, 4, 7, 20]) {
	await test(`runs each case once, on all its targets in one shard, over ${count} shards`, () => {
		const shards = shardsOf("/repo", count);
		const every = TARGETS.flatMap((target) => CASES.map((file) => `${target} ${file}`));
		deepStrictEqual(shards.flat().sort(), every.sort());

		for (const shard of shards) {
			const files = new Set(shard.map((line) => line.split(" ")[1]));
			strictEqual(shard.length, files.size * TARGETS.length);
		}
	});
}

await test("gives every shard the same number of cases, give or take one", () => {
	const sizes = shardsOf("/repo", 3).map((shard) => shard.length / TARGETS.length);
	deepStrictEqual(
		sizes.sort((a, b) => a - b),
		[6, 7, 7],
	);
});

await test("splits the same way wherever the checkout is", () => {
	deepStrictEqual(shardsOf("/repo", 3), shardsOf("/home/runner/work/inkline", 3));
});

await test("spreads neighboring cases over the shards", () => {
	const [first = []] = shardsOf("/repo", 2);
	const files = new Set(first.map((line) => line.split(" ")[1]));
	notDeepStrictEqual(files, new Set(CASES.slice(0, 10)));
});
