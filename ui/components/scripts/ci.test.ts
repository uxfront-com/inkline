/** Holds `ci.yml` to what it has to repeat from the rest of the repository. */
import { deepStrictEqual, ok } from "node:assert";
import { globSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

import { parse } from "yaml";

import config from "../unframework.config.ts";
import seconds from "./case-seconds.json" with { type: "json" };
import { caseName, shardFiles } from "./case-shards.ts";
import { ROOT } from "./recipes.ts";

const REPOSITORY = join(ROOT, "../..");
const IMAGE = "mcr.microsoft.com/playwright";
/** The target `unframework visual` adds to every run, since the others are compared with it. */
const REFERENCE = "vue";
/** How much longer than the average the slowest shard may take. */
const MAX_OVER_AVERAGE = 1.2;

interface Job {
	container?: { image: string };
	strategy?: { matrix: { shard?: Array<number>; targets?: Array<Array<string>> } };
}

interface Lockfile {
	importers: Record<string, Record<string, Record<string, { version: string }>>>;
}

function readYaml<Content>(path: string): Content {
	return parse(readFileSync(join(REPOSITORY, path), "utf8")) as Content;
}

const { jobs } = readYaml<{ jobs: Record<string, Job> }>(".github/workflows/ci.yml");

await test("the browser jobs run in the image of the lockfile's Playwright", () => {
	const { importers } = readYaml<Lockfile>("pnpm-lock.yaml");
	const versions = Object.values(importers)
		.flatMap((groups) => Object.values(groups))
		.flatMap((packages) => packages.playwright?.version ?? []);
	const images = Object.values(jobs).flatMap(({ container }) => container?.image ?? []);
	ok(versions.length > 0, "no package in pnpm-lock.yaml depends on playwright");
	ok(images.length > 0, "no job in ci.yml runs in a container");

	// One line for each, so a failure names the version that differs.
	const expected = [...new Set(versions)].map((version) => `${IMAGE}:v${version}-noble`);
	deepStrictEqual([...new Set(images)], expected);
});

await test("the Visual jobs cover every target", () => {
	const targets = (jobs.visual?.strategy?.matrix.targets ?? []).flat();
	deepStrictEqual([REFERENCE, ...targets].sort(), [...config.targets].sort());
});

await test("no shard of the component tests holds much more than the average", () => {
	const count = jobs["component-tests"]?.strategy?.matrix.shard?.length ?? 0;
	const known: Readonly<Record<string, number>> = seconds;
	const cases = globSync("test/*/*/*.test.ts", { cwd: ROOT });
	const specs = [...cases, "../spec.js"].map((file) => ({ moduleId: join(ROOT, file) }));
	const loads = Array.from({ length: count }, (_, index) =>
		shardFiles(specs, ROOT, { index: index + 1, count })
			.map(({ moduleId }) => known[caseName(relative(ROOT, moduleId))] ?? 0)
			.reduce((sum, each) => sum + each, 0),
	);
	const average = loads.reduce((sum, each) => sum + each, 0) / count;
	ok(
		Math.max(...loads) <= average * MAX_OVER_AVERAGE,
		`the shards hold ${loads.join(", ")} seconds: measure them again with scripts/case-seconds.ts`,
	);
});
