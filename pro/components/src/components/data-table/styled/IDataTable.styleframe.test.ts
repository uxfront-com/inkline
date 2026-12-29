import { strictEqual } from "node:assert";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

import { transpileTypes } from "../../../../../../ui/components/scripts/recipes.ts";

const ROOT = resolve(import.meta.dirname, "../../../..");
const FREE_ROOT = resolve(ROOT, "../../ui/components");

/** The line that declares a recipe's props in `source`. */
function declared(source: string, name: string): string | undefined {
	return new RegExp(`^export type ${name} = .+;$`, "m").exec(source)?.[0];
}

// The look types its recipe's props from the family's `types.ts`, since a project's `recipes.ts`
// belongs to the free components. So a recipe whose axes change must change that line too.
await test("types.ts declares the recipe's props as Styleframe does", async () => {
	const files = await transpileTypes([ROOT, FREE_ROOT]);
	const generated = files
		.map(({ content }) => declared(content, "DataTableRecipeProps"))
		.find((line) => line !== undefined);
	const written = declared(
		readFileSync(join(import.meta.dirname, "../types.ts"), "utf8"),
		"DataTableRecipeProps",
	);
	strictEqual(generated === undefined, false, "Styleframe declared no DataTableRecipeProps");
	strictEqual(written, generated, "types.ts is stale: copy the line Styleframe declares");
});
