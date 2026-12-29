/**
 * Writes the registry: one item in shadcn's registry item format for each styled component and
 * framework, `dist/registry/<framework>/<name>.json`, and an `index.json` of each framework's items
 * in shadcn's registry format. An item installs a styled component into a project as code, its
 * recipe file included, while the base component it styles stays in `@inkline/<framework>`.
 *
 * The files come from a second Unframework build, `unframework.registry.config.ts`, as they are:
 * never edit one here. Each item is self-contained, since shadcn reads a relative
 * `registryDependencies` path from the project's folder, not the item's. So it carries every file
 * its own files reach by a relative import, and the recipe file of each styled component among them.
 *
 * `pnpm --filter @inkline/components registry` runs the build, then this.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import ts from "@typescript/typescript6";
import { parse } from "yaml";

import { barrelSources, componentScript, FRAMEWORKS, resolveEmitted } from "./api-report.ts";
import { readFamilies } from "./families.ts";
import { ROOT } from "./recipes.ts";

/** Where the items go, in a folder for each framework. */
export const REGISTRY_DIR = join(ROOT, "dist/registry");

/** Where Unframework writes the styled components with their bases from `@inkline/<framework>`. */
const BUILD_DIR = join(ROOT, "dist-registry");

/** The folder of a project every file lands in, in the tree Unframework writes. */
const TARGET_DIR = "src/inkline";

interface RegistryFile {
	/** The file's path in Unframework's output, or in `src/` for a recipe file. */
	path: string;
	type: "registry:file";
	/** Where the file lands in the project. */
	target: string;
	content: string;
}

export interface RegistryItem {
	$schema: string;
	name: string;
	type: "registry:item";
	/** The packages its files import, beside the framework. */
	dependencies: Array<string>;
	files: Array<RegistryFile>;
	meta: {
		/** The other items whose styled files this one carries. */
		requires: Array<string>;
	};
}

/** The items of one target's build of the components in `sourceDir`, in name order. */
export async function buildItems(
	buildDir: string,
	dependencies: Array<string>,
	sourceDir = join(ROOT, "src"),
): Promise<Array<RegistryItem>> {
	const families = await readFamilies(join(sourceDir, "components"));
	/** The parts that go with each component, which it doesn't import. */
	const partsOf = Object.fromEntries(families.flatMap(({ parts = {} }) => Object.entries(parts)));
	/** The styled components whose recipe each component wears without rendering them. */
	const recipesOf = Object.fromEntries(
		families.flatMap(({ recipes = {} }) => Object.entries(recipes)),
	);
	/** Each styled component, by its file. */
	const styled = new Map(
		[...barrelSources(buildDir, ["index.ts"])].map(([name, { file }]) => [file, name]),
	);
	const fileOf = new Map([...styled].map(([file, name]) => [name, file]));
	/** The file of a component that `component` names in its `family.ts`. */
	const named = (component: string, name: string) => {
		const path = fileOf.get(name);
		if (!path) {
			throw new Error(`${name}, which goes with ${component}, isn't in ${buildDir}'s barrel`);
		}
		return path;
	};
	return [...styled]
		.map(([file, component]): RegistryItem => {
			const parts = (partsOf[component] ?? []).map((part) => named(component, part));
			const files = [...new Set([file, ...parts].flatMap(closure))];
			const components = files.flatMap((path) => styled.get(path) ?? []);
			const worn = (recipesOf[component] ?? []).map((name) => named(component, name));
			const recipes = [...files, ...worn].flatMap((path) => {
				const name = styled.get(path);
				const recipe = join(sourceDir, relative(buildDir, dirname(path)), `${name}.styleframe.ts`);
				return name && existsSync(recipe) ? [recipe] : [];
			});
			return {
				$schema: "https://ui.shadcn.com/schema/registry-item.json",
				name: itemName(component),
				type: "registry:item",
				dependencies,
				files: [
					...files.map((path) => registryFile(buildDir, path)),
					...recipes.map((path) => registryFile(sourceDir, path)),
				],
				meta: {
					requires: components
						.flatMap((name) => (name === component ? [] : [itemName(name)]))
						.sort(),
				},
			};
		})
		.sort((a, b) => a.name.localeCompare(b.name));
}

/** `ICheckboxGroupItem` is the item `checkbox-group-item`. */
function itemName(component: string): string {
	return component
		.slice(1)
		.replaceAll(/(?!^)([A-Z])/g, "-$1")
		.toLowerCase();
}

function registryFile(root: string, file: string): RegistryFile {
	const path = relative(root, file);
	return {
		path,
		type: "registry:file",
		target: `${TARGET_DIR}/${path}`,
		content: readFileSync(file, "utf8"),
	};
}

/** A file and every file it reaches by a relative import, itself first. */
function closure(entry: string): Array<string> {
	const files = new Set([entry]);
	// A set visits what's added to it while it's read, so this follows each import to its own.
	for (const file of files) {
		const source = componentScript(file) ?? readFileSync(file, "utf8");
		for (const { fileName } of ts.preProcessFile(source).importedFiles) {
			if (fileName.startsWith(".")) {
				files.add(resolveEmitted(resolve(dirname(file), fileName)));
			}
		}
	}
	return [...files];
}

// ---------------------------------------------------------------------------------------------------
// Dependencies

/** The range `pnpm-workspace.yaml`'s `catalog:` gives a package, since an item can't say `catalog:`. */
export function catalogRange(name: string): string {
	const { catalog } = parse(readFileSync(join(ROOT, "../../pnpm-workspace.yaml"), "utf8")) as {
		catalog: Record<string, string>;
	};
	const range = catalog[name];
	if (!range) {
		throw new Error(`pnpm-workspace.yaml has no catalog entry for ${name}`);
	}
	return range;
}

/** The package in a folder, at the version its manifest has, which a release publishes with the items. */
export function pinned(folder: string): string {
	const { name, version } = JSON.parse(readFileSync(join(folder, "package.json"), "utf8")) as {
		name: string;
		version: string;
	};
	return `${name}@${version}`;
}

/** Writes a package's items to `dir`, with the index of them. */
export function writeItems(dir: string, name: string, items: Array<RegistryItem>): void {
	const index = {
		$schema: "https://ui.shadcn.com/schema/registry.json",
		name,
		homepage: "https://inkline.io",
		items: items.map((item) => ({
			...item,
			files: item.files.map(({ content: _content, ...file }) => file),
		})),
	};
	mkdirSync(dir, { recursive: true });
	for (const [file, json] of [
		["index", index] as const,
		...items.map((i) => [i.name, i] as const),
	]) {
		writeFileSync(join(dir, `${file}.json`), `${JSON.stringify(json, null, 2)}\n`);
	}
	console.log(`Wrote ${items.length} items to ${relative(process.cwd(), dir)}`);
}

// ---------------------------------------------------------------------------------------------------
// Command line

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
	rmSync(REGISTRY_DIR, { recursive: true, force: true });
	for (const framework of FRAMEWORKS) {
		const items = await buildItems(join(BUILD_DIR, framework), [
			pinned(join(ROOT, "..", framework)),
			pinned(join(ROOT, "../theme")),
			`@styleframe/runtime@${catalogRange("@styleframe/runtime")}`,
		]);
		writeItems(join(REGISTRY_DIR, framework), `@inkline/${framework}`, items);
	}
}
