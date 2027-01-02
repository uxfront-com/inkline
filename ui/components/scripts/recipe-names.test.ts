import { deepStrictEqual } from "node:assert";
import { globSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { test } from "node:test";

const COMPONENTS = "src/components";
const RECIPES = "../theme/src/recipes";

// The recipe folders in `@inkline/theme` with no component of the same name, and why.
const NO_COMPONENT: Record<string, string> = {
	chip: "its component hasn't shipped yet",
	dismiss: "a shared helper for close buttons, not a component",
	"page-hero": "its component hasn't shipped yet",
	placeholder: "its component hasn't shipped yet",
};

/** The name of each recipe a file exports. */
const EXPORTED_RECIPES = /(?<=^export const )use\w+Recipe\b/gm;

/** The names of the folders right inside `path`. */
function foldersIn(path: string): Array<string> {
	return readdirSync(path, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name);
}

// People who know a component's name can then guess where its recipes are.
await test("every recipe folder has the name of a component", () => {
	const components = foldersIn(COMPONENTS);
	const unmatched = foldersIn(RECIPES).filter(
		(folder) => !components.includes(folder) && !(folder in NO_COMPONENT),
	);
	deepStrictEqual(
		unmatched,
		[],
		`Name these folders of ${RECIPES} after their component, or give the reason in NO_COMPONENT: ${unmatched.join(", ")}`,
	);
});

await test("every component takes its recipes from the folder with its name", () => {
	const folderOf = new Map<string, string>();
	for (const file of globSync(`${RECIPES}/*/*.ts`, { exclude: ["**/*.test.ts"] })) {
		// A file can export more than one, like `useProgressRecipe.ts`.
		for (const recipe of readFileSync(file, "utf8").match(EXPORTED_RECIPES) ?? []) {
			folderOf.set(recipe, basename(dirname(file)));
		}
	}
	const elsewhere: Array<string> = [];
	for (const component of foldersIn(COMPONENTS)) {
		for (const file of globSync(join(COMPONENTS, component, "**/*.styleframe.ts"))) {
			for (const recipe of new Set(readFileSync(file, "utf8").match(/\buse\w+Recipe\b/g) ?? [])) {
				const folder = folderOf.get(recipe);
				if (folder !== component) {
					elsewhere.push(`${component} uses ${recipe} from ${folder ?? "no recipe folder"}`);
				}
			}
		}
	}
	deepStrictEqual(elsewhere, [], "Move each recipe to the folder of the component that uses it");
});
