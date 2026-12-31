/**
 * Splits the barrel `unframework build` writes for each target, `dist/<target>/index.ts`, into the
 * two entries each framework package ships: `index.ts`, the base components (the lines that export
 * from a `/headless/` directory), and `styled.ts`, the styled ones (from `/styled/`). It fails on a
 * line that is in neither, so a component in another directory can't ship by accident.
 *
 * Angular fills a component's slot through a directive that Unframework exports beside the component,
 * like `IButtonBaseLeading`, and leaves out of the barrel. So each entry also exports the slot
 * directives of its components, under the names Unframework gives them.
 *
 * The base entry also exports the functions a family keeps outside its components, like `toast()`,
 * `confirmDialog()` and `fileOf()`, with their types, on every target that runs code in the page. Astro
 * runs none, so it has only those a family says it needs `onServer`. The types an app writes its data in, like the Command Palette's
 * `Command`, are there on every target. Each family lists its own in its `family.ts`.
 *
 * `pnpm --filter @inkline/components build` runs it after `unframework build`. A folder named after
 * the script takes the place of `ui/components`, like `pro/components`.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { FRAMEWORKS } from "./api-report.ts";
import type { Family } from "./families.ts";
import { readFamilies } from "./families.ts";
import { ROOT } from "./recipes.ts";

/** The line that exports the types of a module. */
export const typesLine = (module: string, types: Array<string>) =>
	`export type { ${types.join(", ")} } from "${module}";\n`;

/**
 * The lines that export the families' functions from a target's base entry. On a target with no
 * client, they're only the ones a server needs.
 */
export function functionExports(target: string, families: Array<Family>): string {
	return families
		.flatMap(({ name, functions = [] }) =>
			functions
				.filter(({ onServer }) => onServer || target !== "astro")
				.map(({ module, values, types }) => {
					const path = `./components/${name}/${module}`;
					return `export { ${values.join(", ")} } from "${path}";\n${types.length > 0 ? typesLine(path, types) : ""}`;
				}),
		)
		.join("");
}

/** The lines that export the families' types of data from the base entry. */
export function typeExports(families: Array<Family>): string {
	return families
		.map(({ name, types }) => (types ? typesLine(`./components/${name}/types`, types) : ""))
		.join("");
}

/**
 * The two entries of one target's barrel, without the components that only another component of their
 * family renders. Throws on a line that is in neither.
 */
export function splitBarrel(
	barrel: string,
	families: Array<Family>,
	file = "index.ts",
): { index: string; styled: string } {
	const hidden = families.flatMap(({ internal = [] }) => internal);
	const index: Array<string> = [];
	const styled: Array<string> = [];
	for (const line of barrel.split("\n")) {
		if (line.trim() === "" || hidden.some((name) => line.includes(` as ${name} `))) {
			continue;
		}
		if (line.includes("/headless/")) {
			index.push(line);
		} else if (line.includes("/styled/")) {
			styled.push(line);
		} else {
			throw new Error(
				`${file}: \`${line}\` exports from neither a styled nor a headless directory`,
			);
		}
	}
	if (index.length === 0 || styled.length === 0) {
		throw new Error(`${file}: a barrel with no headless or no styled component`);
	}
	return { index: `${index.join("\n")}\n`, styled: `${styled.join("\n")}\n` };
}

/** The slot directives an Angular component's module exports, like `IButtonBaseLeading`. */
export function slotDirectives(source: string): Array<string> {
	return [...source.matchAll(/@Directive\(\{[^}]*\}\)\s*export class (\w+)/g)].map(
		([, name = ""]) => name,
	);
}

/** An Angular entry, with the slot directives of each component it exports after the component. */
function withSlotDirectives(entry: string, dir: string): string {
	return entry.replaceAll(/^.* from "(.+)";$/gm, (line, specifier: string) => {
		const names = slotDirectives(readFileSync(join(dir, `${specifier}.ts`), "utf8"));
		return names.length > 0 ? `${line}\nexport { ${names.join(", ")} } from "${specifier}";` : line;
	});
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
	const root = resolve(process.argv[2] ?? ROOT);
	const families = await readFamilies(join(root, "src/components"));
	for (const target of FRAMEWORKS) {
		const dir = join(root, "dist", target);
		const file = join(dir, "index.ts");
		if (!existsSync(file)) {
			throw new Error(`${file} doesn't exist: run \`unframework build\` first`);
		}
		// Already split: `unframework build` cleans the tree, so a `styled.ts` means this ran.
		if (existsSync(join(dir, "styled.ts"))) {
			continue;
		}
		const { index, styled } = splitBarrel(readFileSync(file, "utf8"), families, file);
		const entries = {
			[file]: index + functionExports(target, families) + typeExports(families),
			[join(dir, "styled.ts")]: styled,
		};
		for (const [path, entry] of Object.entries(entries)) {
			writeFileSync(path, target === "angular" ? withSlotDirectives(entry, dir) : entry);
		}
	}
}
