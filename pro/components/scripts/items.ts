/**
 * Writes Pro's registry items: one for each styled component and framework,
 * `dist/registry/<framework>/<name>.json`, in the format and through the code of the free ones
 * (`ui/components/scripts/registry.ts`). An item holds the look alone. Its behavior stays in
 * `@inkline-pro/<framework>`, so it fails on an item with a plain module of `headless/` that isn't a
 * re-export of that package.
 *
 * The items never ship in `@inkline-pro/<framework>`: only the registry serves them, with a key.
 *
 * `pnpm --filter @inkline-pro/components registry` runs it twice, around Unframework's build:
 *
 * 1. `stage` puts the free sources and Pro's in one tree, where a Pro item's free parts sit beside it
 *    as they do in a project.
 * 2. `write` writes the items from that build.
 */
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

import { FRAMEWORKS } from "../../../ui/components/scripts/api-report.ts";
import { functionExports, typesLine } from "../../../ui/components/scripts/barrels.ts";
import type { Family } from "../../../ui/components/scripts/families.ts";
import { readFamilies } from "../../../ui/components/scripts/families.ts";
import type { RegistryItem } from "../../../ui/components/scripts/registry.ts";
import {
	buildItems,
	catalogRange,
	pinned,
	writeItems,
} from "../../../ui/components/scripts/registry.ts";

const ROOT = resolve(import.meta.dirname, "..");
const FREE_ROOT = resolve(ROOT, "../../ui/components");
const REPOSITORY = resolve(ROOT, "../..");

/** Pro's sources. */
export const SOURCE_DIR = join(ROOT, "src");
/** The tree the registry's build compiles, from this package's folder. */
export const STAGE_DIR = ".registry/src";

/** Where the package's name goes in a staged re-export, which each framework's items fill in. */
const PACKAGE = "@inkline-pro/{target}";

/** What no item carries, and a build of the items doesn't need. */
const LEFT_OUT = /(?:^|\/)examples$|\.test\.ts$/;

/** The component families of a source tree, by folder name. */
export function familiesIn(sourceDir: string): Array<string> {
	return readdirSync(join(sourceDir, "components"), { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map(({ name }) => name)
		.sort();
}

/** Puts the free sources and Pro's in one tree, with Pro's functions imported from its package. */
export async function stage(freeDir: string, proDir: string, stageDir: string): Promise<void> {
	const free = new Set(familiesIn(freeDir));
	const taken = familiesIn(proDir).filter((name) => free.has(name));
	if (taken.length > 0) {
		throw new Error(
			`${taken.join(", ")}: a free family has this name, and an item can't hold both`,
		);
	}
	rmSync(stageDir, { recursive: true, force: true });
	for (const dir of [freeDir, proDir]) {
		cpSync(dir, stageDir, { recursive: true, filter: (path) => !LEFT_OUT.test(path) });
	}
	for (const name of familiesIn(proDir)) {
		const family = join("components", name);
		for (const file of readdirSync(join(stageDir, family), { recursive: true, encoding: "utf8" })) {
			if (/\.tsx?$/.test(file)) {
				const path = join(family, file);
				const source = readFileSync(join(stageDir, path), "utf8");
				writeFileSync(join(stageDir, path), besideFree(source, path, { freeDir, proDir }));
			}
		}
	}
	for (const { name, functions = [] } of await readFamilies(join(proDir, "components"))) {
		for (const { module, values, types } of functions) {
			writeFileSync(
				join(stageDir, "components", name, `${module}.ts`),
				`export { ${values.join(", ")} } from "${PACKAGE}";\n${types.length > 0 ? typesLine(PACKAGE, types) : ""}`,
			);
		}
	}
}

/** A Pro source whose imports of the free sources find them in the staged tree. */
function besideFree(
	source: string,
	path: string,
	{ freeDir, proDir }: { freeDir: string; proDir: string },
): string {
	return source.replaceAll(
		/(\bfrom ")(\.[^"]+)(")/g,
		(match: string, before: string, specifier: string, after: string) => {
			const target = relative(freeDir, resolve(proDir, dirname(path), specifier));
			return target.startsWith("..")
				? match
				: `${before}${relative(dirname(path), target).split(sep).join("/")}${after}`;
		},
	);
}

/** One framework's items of the Pro components, with the package's name in each re-export. */
export function proItems(
	items: Array<RegistryItem>,
	families: Array<string>,
	framework: string,
): Array<RegistryItem> {
	const styled = new RegExp(`^components/(?:${families.join("|")})/styled/`);
	const own = items.filter(({ files: [first] }) => first && styled.test(first.path));
	return own.map((item) => ({
		...item,
		files: item.files.map((file) => ({
			...file,
			content: file.content.replaceAll(PACKAGE, `@inkline-pro/${framework}`),
		})),
	}));
}

/** The items' files that carry Pro's behavior, which only its package may, each with its item. */
export function carriedBehavior(
	items: Array<RegistryItem>,
	families: Array<Family | { name: string }>,
	framework: string,
): Array<string> {
	const headless = new RegExp(
		`^components/(?:${families.map(({ name }) => name).join("|")})/headless/`,
	);
	// The names the package has on this framework: Astro's exports only the functions a server needs.
	const exported = functionExports(framework, families);
	return items.flatMap((item) =>
		item.files
			.filter(({ path, content }) => {
				if (!headless.test(path)) {
					return false;
				}
				const module = `./${path.replace(/\.\w+$/, "")}`;
				return (
					!isReexport(content, `@inkline-pro/${framework}`) || !exported.includes(`"${module}"`)
				);
			})
			.map(({ path }) => `${framework}/${item.name}: ${path}`),
	);
}

/** Whether a module holds nothing but exports from `from`. */
function isReexport(source: string, from: string): boolean {
	const lines = source
		.split("\n")
		.filter((line) => line.trim() !== "" && !line.startsWith("//# sourceMappingURL="));
	return (
		lines.length > 0 &&
		lines.every(
			(line) =>
				/^export (?:type )?\{[^{}]*\} from "[^"]+";$/.test(line) && line.endsWith(`"${from}";`),
		)
	);
}

async function write(): Promise<void> {
	const names = familiesIn(SOURCE_DIR);
	const lists = await readFamilies(join(SOURCE_DIR, "components"));
	const families = names.map((name) => lists.find((family) => family.name === name) ?? { name });
	const registry = join(ROOT, "dist/registry");
	rmSync(registry, { recursive: true, force: true });
	for (const framework of FRAMEWORKS) {
		const built = await buildItems(
			join(ROOT, "dist-registry", framework),
			[
				pinned(join(REPOSITORY, "pro", framework)),
				pinned(join(REPOSITORY, "ui", framework)),
				pinned(join(REPOSITORY, "ui/theme")),
				`@styleframe/runtime@${catalogRange("@styleframe/runtime")}`,
			],
			join(ROOT, STAGE_DIR),
		);
		const items = proItems(built, names, framework);
		const carried = carriedBehavior(items, families, framework);
		if (carried.length > 0) {
			throw new Error(
				`an item holds the look alone, and these files hold behavior. Name each one under \`functions\` in its family.ts, so @inkline-pro/${framework} exports it:\n${carried.join("\n")}`,
			);
		}
		writeItems(join(registry, framework), `@inkline-pro/${framework}`, items);
	}
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
	const step = process.argv[2];
	if (step === "stage") {
		await stage(join(FREE_ROOT, "src"), SOURCE_DIR, join(ROOT, STAGE_DIR));
	} else if (step === "write") {
		await write();
	} else {
		throw new Error(`usage: node scripts/items.ts <stage|write>, not \`${step ?? ""}\``);
	}
}
