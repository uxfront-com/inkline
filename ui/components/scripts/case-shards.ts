/**
 * How `test:targets -- --shard=<index>/<count>` splits the component tests: by case, so each case
 * runs on all its targets in one shard, and by seconds, so the shards end together.
 *
 * Every target's screenshot is compared with the one the reference target takes in the same run.
 * Vitest's own split cuts its list of files by count, so it can put a case's targets in two shards.
 * The comparisons that lose their reference are then skipped, and the run still passes.
 */
import { relative } from "node:path";

import { BaseSequencer } from "vitest/node";
import type { TestSpecification } from "vitest/node";

import caseSeconds from "./case-seconds.json" with { type: "json" };

/** One part of a sharded run, counted from 1, as in `--shard=1/3`. */
interface Shard {
	index: number;
	count: number;
}

/** The seconds each case takes, over all its targets. */
export type CaseSeconds = Readonly<Record<string, number>>;

/** The one spec that isn't a case: `@unframework.dev/testing`'s, which renders them all on the server. */
const SERVER_RENDERS = "server renders";

/**
 * A spec's name in `case-seconds.json`, from its path relative to the folder of components. The
 * server renders' spec is outside that folder, at a path that changes with each version.
 */
export function caseName(path: string): string {
	return path.startsWith("..") ? SERVER_RENDERS : path;
}

/** The specs one shard runs: every spec of each test file that falls in it. */
export function shardFiles<Spec extends { moduleId: string }>(
	specs: ReadonlyArray<Spec>,
	root: string,
	{ index, count }: Shard,
	seconds: CaseSeconds = caseSeconds,
): Array<Spec> {
	// A case nobody has measured yet counts as an average one.
	const known = Object.values(seconds);
	const average = known.reduce((sum, each) => sum + each, 0) / known.length || 1;
	// The longest case first, and equal ones by name, so every shard of a run makes the same split.
	const files = [...new Set(specs.map(({ moduleId }) => moduleId))]
		.map((file) => {
			const name = caseName(relative(root, file));
			return { file, name, seconds: seconds[name] ?? average };
		})
		.sort((a, b) => b.seconds - a.seconds || (a.name < b.name ? -1 : 1));

	// Each case goes to the shard with the least to do so far.
	const shards = Array.from({ length: count }, () => ({ seconds: 0, files: new Set<string>() }));
	for (const { file, seconds: taken } of files) {
		const emptiest = shards.reduce((least, shard) =>
			shard.seconds < least.seconds ? shard : least,
		);
		emptiest.seconds += taken;
		emptiest.files.add(file);
	}
	const inShard = shards[index - 1]?.files;
	return specs.filter(({ moduleId }) => inShard?.has(moduleId));
}

/** Vitest's sequencer, with `--shard` split by case. Vitest calls `shard` only when it's passed. */
export class CaseSequencer extends BaseSequencer {
	override async shard(specs: Array<TestSpecification>): Promise<Array<TestSpecification>> {
		const { root, shard } = this.ctx.config;
		return shard ? shardFiles(specs, root, shard) : specs;
	}
}
