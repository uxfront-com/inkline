import { deepStrictEqual } from "node:assert";
import { readFileSync } from "node:fs";
import { glob } from "node:fs/promises";
import { test } from "node:test";

// An example lays itself out with Styleframe's utility classes, like `_gap:xs`, which the scanner in
// `unframework.config.ts` finds, so its spacing and type come from the theme's tokens. An inline
// `style` can read a token the stylesheet never defines, and then silently does nothing.
await test("no example sets an inline style", async () => {
	const styled: Array<string> = [];
	for await (const file of glob("src/components/*/examples/*.example.uf.tsx")) {
		if (/\sstyle=/.test(readFileSync(file, "utf8"))) {
			styled.push(file);
		}
	}
	deepStrictEqual(styled, [], "Use utility classes in these examples, not `style`");
});
