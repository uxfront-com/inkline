/**
 * How `test:targets -- --shard=<index>/<count>` splits the component tests: by case, so each case
 * runs on all its targets in one shard.
 *
 * Every target's screenshot is compared with the one the reference target takes in the same run.
 * Vitest's own split cuts its list of files by count, so it can put a case's targets in two shards.
 * The comparisons that lose their reference are then skipped, and the run still passes.
 */
import { createHash } from "node:crypto";
import { relative } from "node:path";

import { BaseSequencer } from "vitest/node";
import type { TestSpecification } from "vitest/node";

/** One part of a sharded run, counted from 1, as in `--shard=1/3`. */
interface Shard {
	index: number;
	count: number;
}

/** The specs one shard runs: every spec of each test file that falls in it. */
export function shardFiles<Spec extends { moduleId: string }>(
	specs: ReadonlyArray<Spec>,
	root: string,
	{ index, count }: Shard,
): Array<Spec> {
	// The hash spreads a family's cases over the shards, and the relative path makes it the same on
	// every machine.
	const files = [...new Set(specs.map(({ moduleId }) => moduleId))]
		.map((file) => ({
			file,
			hash: createHash("sha1").update(relative(root, file)).digest("hex"),
		}))
		.sort((a, b) => (a.hash < b.hash ? -1 : 1))
		.map(({ file }) => file);
	const startOf = (shard: number) => Math.floor(((shard - 1) * files.length) / count);
	const inShard = new Set(files.slice(startOf(index), startOf(index + 1)));
	return specs.filter(({ moduleId }) => inShard.has(moduleId));
}

/** Vitest's sequencer, with `--shard` split by case. Vitest calls `shard` only when it's passed. */
export class CaseSequencer extends BaseSequencer {
	override async shard(specs: Array<TestSpecification>): Promise<Array<TestSpecification>> {
		const { root, shard } = this.ctx.config;
		return shard ? shardFiles(specs, root, shard) : specs;
	}
}
