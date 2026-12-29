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
 * runs none, so it has none of them. The types an app writes its data in, like the Command Palette's
 * `Command`, are there on every target.
 *
 * `pnpm --filter @inkline/components build` runs it after `unframework build`.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import config from "../unframework.config.ts";

const ROOT = resolve(import.meta.dirname, "..");

/** The functions the base entry exports beside the components, with their types, by module. */
export const FUNCTIONS: Array<{ module: string; values: Array<string>; types: Array<string> }> = [
	{
		module: "./components/toast/toast",
		values: ["toast"],
		types: ["ToastAction", "ToastHandle", "ToastOptions", "ToastType"],
	},
	{
		module: "./components/confirm-dialog/confirm",
		values: ["confirmDialog"],
		types: ["ConfirmDialogOptions"],
	},
	{ module: "./components/file-upload/files", values: ["fileOf"], types: [] },
];

/** The line that exports the types of a module. */
const typesLine = (module: string, types: Array<string>) =>
	`export type { ${types.join(", ")} } from "${module}";\n`;

/** The lines that export `FUNCTIONS` from a target's base entry, or none on a target with no client. */
export function functionExports(target: string): string {
	if (target === "astro") {
		return "";
	}
	return FUNCTIONS.map(
		({ module, values, types }) =>
			`export { ${values.join(", ")} } from "${module}";\n${types.length > 0 ? typesLine(module, types) : ""}`,
	).join("");
}

/** The types of data the base entry exports, by module. */
export const TYPES = [
	{ module: "./components/breadcrumb/types", types: ["BreadcrumbItem"] },
	{ module: "./components/carousel/types", types: ["CarouselLabels", "CarouselSlide"] },
	{ module: "./components/command-palette/types", types: ["Command", "CommandGroup"] },
	{ module: "./components/file-upload/types", types: ["FileUploadItem", "FileUploadLabels"] },
	{ module: "./components/form/types", types: ["FormError"] },
	{ module: "./components/list/types", types: ["ListItem"] },
	{
		module: "./components/navigation-menu/types",
		types: [
			"NavigationMenuGroup",
			"NavigationMenuItem",
			"NavigationMenuLink",
			"NavigationMenuSection",
		],
	},
	{
		module: "./components/sidebar/types",
		types: ["SidebarItem", "SidebarLink", "SidebarGroup", "SidebarSection"],
	},
	{ module: "./components/splitter/types", types: ["SplitterLabels"] },
	{ module: "./components/stepper/types", types: ["StepperLabels", "StepperStep"] },
	{ module: "./components/time-picker/types", types: ["UnavailableTimes"] },
];

/** The components that only another component of their family renders, so neither entry exports them. */
const INTERNAL = ["ISidebarPanelBase"];

/** The lines that export `TYPES` from the base entry. */
export function typeExports(): string {
	return TYPES.map(({ module, types }) => typesLine(module, types)).join("");
}

/** The two entries of one target's barrel. Throws on a line that is in neither. */
export function splitBarrel(barrel: string, file = "index.ts"): { index: string; styled: string } {
	const index: Array<string> = [];
	const styled: Array<string> = [];
	for (const line of barrel.split("\n")) {
		if (line.trim() === "" || INTERNAL.some((name) => line.includes(` as ${name} `))) {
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
	for (const target of config.targets ?? []) {
		const dir = join(ROOT, config.outDir ?? "dist", target);
		const file = join(dir, "index.ts");
		if (!existsSync(file)) {
			throw new Error(`${file} doesn't exist: run \`unframework build\` first`);
		}
		// Already split: `unframework build` cleans the tree, so a `styled.ts` means this ran.
		if (existsSync(join(dir, "styled.ts"))) {
			continue;
		}
		const { index, styled } = splitBarrel(readFileSync(file, "utf8"), file);
		const entries = {
			[file]: index + functionExports(target) + typeExports(),
			[join(dir, "styled.ts")]: styled,
		};
		for (const [path, entry] of Object.entries(entries)) {
			writeFileSync(path, target === "angular" ? withSlotDirectives(entry, dir) : entry);
		}
	}
}
