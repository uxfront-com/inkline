import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { test } from "node:test";

import config from "../vitest.config.ts";
import { readSeconds } from "./case-seconds.ts";
import { shardFiles } from "./case-shards.ts";
import type { CaseSeconds } from "./case-shards.ts";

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

await test("gives every shard the same number of cases nobody has measured, give or take one", () => {
	const sizes = shardsOf("/repo", 3).map((shard) => shard.length / TARGETS.length);
	deepStrictEqual(
		sizes.sort((a, b) => a - b),
		[6, 7, 7],
	);
});

await test("splits the same way wherever the checkout is", () => {
	deepStrictEqual(shardsOf("/repo", 3), shardsOf("/home/runner/work/inkline", 3));
});

/** The files each of `count` shards runs, when they take these seconds. */
function filesOf(seconds: CaseSeconds, count: number): Array<Array<string>> {
	const specs = Object.keys(seconds).map((file) => ({ moduleId: `/repo/${file}` }));
	return Array.from({ length: count }, (_, index) =>
		shardFiles(specs, "/repo", { index: index + 1, count }, seconds).map(({ moduleId }) =>
			moduleId.slice("/repo/".length),
		),
	);
}

await test("splits by seconds, so one long case can fill a shard", () => {
	deepStrictEqual(filesOf({ long: 60, a: 20, b: 20, c: 20 }, 2), [["long"], ["a", "b", "c"]]);
});

await test("counts a case nobody has measured as an average one", () => {
	const specs = ["long", "short", "new"].map((file) => ({ moduleId: `/repo/${file}` }));
	const first = shardFiles(specs, "/repo", { index: 1, count: 2 }, { long: 60, short: 10 });
	deepStrictEqual(
		first.map(({ moduleId }) => moduleId),
		["/repo/long"],
	);
});

await test("knows the server renders' spec at any version's path", () => {
	const spec = "/repo/node_modules/.pnpm/testing@9.9.9/spec.js";
	const specs = [spec, "/repo/ui/a", "/repo/ui/b"].map((moduleId) => ({ moduleId }));
	const seconds = { "server renders": 60, a: 20, b: 20 };
	deepStrictEqual(shardFiles(specs, "/repo/ui", { index: 1, count: 2 }, seconds), [
		{ moduleId: spec },
	]);
});

await test("reads each case's seconds from a run's log, over all its targets", () => {
	const log = [
		"Component Tests (shard 1)\tRun\t2027-01-01T00:00:00Z  \u001B[32m✓\u001B[39m  browser:vue  test/a/a/a.test.ts (2 tests) 1200ms",
		"2027-01-01T00:00:00Z  ✓  browser:astro  test/a/a/a.test.ts (2 tests | 1 skipped) 500ms",
		"2027-01-01T00:00:00Z  ✓  ssr:vue  ../../node_modules/testing/spec.js (9 tests) 3000ms",
		"2027-01-01T00:00:00Z  ✓  firefox:vue  test/a/a/a.test.ts (2 tests) 9000ms",
		"2027-01-01T00:00:00Z      ✓ test/a/a › default 361ms",
	].join("\n");
	deepStrictEqual(readSeconds(log), { "server renders": 3, "test/a/a/a.test.ts": 2 });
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
