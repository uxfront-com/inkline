import { deepStrictEqual, notDeepStrictEqual, ok, strictEqual } from "node:assert";
import { test } from "node:test";

import config from "../vitest.config.ts";
import { shardFiles } from "./case-shards.ts";

const TARGETS = ["react", "vue", "svelte", "solid", "angular", "qwik", "astro"];
const CASES = Array.from({ length: 20 }, (_, index) => `test/family/case-${index}/case.test.ts`);

type Specs = Array<{ moduleId: string }>;

/** The part of the config that splits a run, with only what a sequencer reads to do it. */
interface SplitConfig {
	test?: {
		sequence?: {
			sequencer?: new (context: {
				config: { root: string; shard: { index: number; count: number } };
			}) => { shard: (specs: Specs) => Promise<Specs> };
		};
	};
}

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

await test("splits by case through the config Vitest reads", async () => {
	const Sequencer = (config as SplitConfig).test?.sequence?.sequencer;
	ok(Sequencer, "vitest.config.ts sets no sequencer, so Vitest's own split can cut a case");

	const root = "/repo";
	const specs = specsIn(root);
	const shards = await Promise.all(
		[1, 2, 3].map((index) =>
			new Sequencer({ config: { root, shard: { index, count: 3 } } }).shard(specs),
		),
	);
	strictEqual(shards.flat().length, specs.length);
	for (const shard of shards) {
		const files = new Set(shard.map(({ moduleId }) => moduleId));
		strictEqual(shard.length, files.size * TARGETS.length);
	}
});
