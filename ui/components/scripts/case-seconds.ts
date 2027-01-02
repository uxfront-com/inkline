/**
 * Writes `case-seconds.json`, the seconds each component case takes over all its targets, which
 * `case-shards.ts` splits the cases by. It reads the component tests' log of a green CI run from stdin:
 *
 *     gh run view <run> --log | grep '^Component Tests' | node scripts/case-seconds.ts
 */
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { text } from "node:stream/consumers";
import { stripVTControlCharacters } from "node:util";

import { caseName } from "./case-shards.ts";
import type { CaseSeconds } from "./case-shards.ts";

/** Vitest's line for a file it ran, like `✓ browser:vue test/card/card/card.test.ts (9 tests) 812ms`. */
const FILE_LINE = /✓\s+(?:browser|ssr):\w+\s+(\S+)\s+\(\d+ tests?\b[^)]*\)\s+(\d+)ms/;

/** The seconds each case took in a log, the names in order. */
export function readSeconds(log: string): CaseSeconds {
	const milliseconds = new Map<string, number>();
	for (const line of stripVTControlCharacters(log).split("\n")) {
		const [, path, taken] = FILE_LINE.exec(line) ?? [];
		if (path && !path.startsWith(".unframework/")) {
			const name = caseName(path);
			milliseconds.set(name, (milliseconds.get(name) ?? 0) + Number(taken));
		}
	}
	return Object.fromEntries(
		[...milliseconds]
			.sort(([a], [b]) => (a < b ? -1 : 1))
			.map(([name, taken]) => [name, Math.ceil(taken / 1000)]),
	);
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
	const seconds = readSeconds(await text(process.stdin));
	if (Object.keys(seconds).length === 0) {
		throw new Error("The log on stdin names no component case, so case-seconds.json is unchanged.");
	}
	writeFileSync(
		join(import.meta.dirname, "case-seconds.json"),
		`${JSON.stringify(seconds, null, "\t")}\n`,
	);
}
