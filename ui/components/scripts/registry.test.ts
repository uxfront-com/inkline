import { deepStrictEqual, ok, rejects, strictEqual, throws } from "node:assert";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, posix } from "node:path";
import { test } from "node:test";

import { FRAMEWORKS, reportFile } from "./api-report.ts";
import type { ApiReport } from "./api-report.ts";
import { ROOT } from "./recipes.ts";
import type { RegistryItem } from "./registry.ts";
import { buildItems, catalogRange, REGISTRY_DIR } from "./registry.ts";

/** The extensions a generated import may leave out. */
const EXTENSIONS = ["", ".ts", ".tsx"];
/** Every static import and re-export: the names it lists, if any, and what it reads them from. */
const IMPORT =
	/^\s*(?:import|export)\s+(?:type\s+)?(?:\w+\s*,?\s*)?(?:\{([^}]*)\}\s*)?from\s*["']([^"']+)["']/gm;

function readJson<T>(file: string): T {
	ok(existsSync(file), `${file} doesn't exist: run \`pnpm registry\` first`);
	return JSON.parse(readFileSync(file, "utf8")) as T;
}

/** The item names the styled sources call for, like `checkbox-group-item`. */
const expected = readdirSync(join(ROOT, "src/components"), { recursive: true, encoding: "utf8" })
	.map((file) => /\/styled\/I(\w+)\.uf\.tsx$/.exec(file)?.[1])
	.filter((name) => name !== undefined)
	.map((name) => name.replaceAll(/(?!^)([A-Z])/g, "-$1").toLowerCase())
	.sort();

const themeVersion = readJson<{ version: string }>(join(ROOT, "../theme/package.json")).version;

function importsOf(content: string): Array<{ names: Array<string>; from: string }> {
	return [...content.matchAll(IMPORT)].map(([, names = "", from = ""]) => ({
		names: names
			.split(",")
			.map((name) =>
				name
					.trim()
					.replace(/^type\s+/, "")
					.replace(/\s+as\s+.*$/, ""),
			)
			.filter((name) => name !== ""),
		from,
	}));
}

for (const framework of FRAMEWORKS) {
	await test(`${framework}: one item for each styled component, and an index of them`, () => {
		const dir = join(REGISTRY_DIR, framework);
		ok(existsSync(dir), `${dir} doesn't exist: run \`pnpm registry\` first`);
		deepStrictEqual(readdirSync(dir).sort(), [...expected, "index"].map((n) => `${n}.json`).sort());

		const index = readJson<{ items: Array<RegistryItem> }>(join(dir, "index.json"));
		deepStrictEqual(
			index.items.map((item) => item.name),
			expected,
		);
		for (const item of index.items) {
			const { files, ...rest } = readJson<RegistryItem>(join(dir, `${item.name}.json`));
			deepStrictEqual(item, {
				...rest,
				files: files.map(({ content: _content, ...file }) => file),
			});
		}
	});

	await test(`${framework}: each item holds everything its files import`, () => {
		const { version } = readJson<{ version: string }>(join(ROOT, "..", framework, "package.json"));
		const api = readJson<ApiReport>(reportFile(framework));
		for (const name of expected) {
			const item = readJson<RegistryItem>(join(REGISTRY_DIR, framework, `${name}.json`));
			strictEqual(item.name, name);
			strictEqual(item.type, "registry:item");
			deepStrictEqual(item.dependencies, [
				`@inkline/${framework}@${version}`,
				`@inkline/theme@${themeVersion}`,
				`@styleframe/runtime@${catalogRange("@styleframe/runtime")}`,
			]);

			const contents = new Map<string, string>();
			for (const file of item.files) {
				strictEqual(file.type, "registry:file");
				strictEqual(file.target, `src/inkline/${file.path}`);
				ok(!contents.has(file.target), `${name} holds ${file.target} twice`);
				contents.set(file.target, file.content);
			}

			// Its own styled file, `IButton.*` or Angular's `i-button.ts`.
			const stem = framework === "angular" ? `i-${name}` : `I${name.replaceAll("-", "")}`;
			ok(
				[...contents.keys()].some((target) => {
					const [base = "", ...rest] = posix.basename(target).split(".");
					return rest.length === 1 && base.toLowerCase() === stem.toLowerCase();
				}),
				`${name} doesn't hold its own styled file`,
			);

			const recipes = [...contents]
				.filter(([target]) => target.endsWith(".styleframe.ts"))
				.map(([, content]) => content)
				.join("\n");
			for (const [target, content] of contents) {
				ok(!content.includes("../headless/"), `${name}: ${target} names a headless file`);
				for (const { names, from } of importsOf(content)) {
					if (from.startsWith(".")) {
						const path = posix.join(posix.dirname(target), from);
						ok(
							EXTENSIONS.some((extension) => contents.has(path + extension)),
							`${name}: ${target} imports ${from}, which the item doesn't hold`,
						);
					} else if (from === "virtual:styleframe" && !target.endsWith(".styleframe.ts")) {
						for (const recipe of names) {
							ok(
								new RegExp(`export const ${recipe}\\b`).test(recipes),
								`${name}: no recipe file exports ${recipe}, which ${target} imports`,
							);
						}
					} else if (from.startsWith("@inkline/") && from !== "@inkline/theme") {
						strictEqual(from, `@inkline/${framework}`);
						const missing = names.filter((base) => !api.entries["."].includes(base));
						deepStrictEqual(missing, [], `${name}: ${from} doesn't export every base it imports`);
					}
				}
			}
		}
	});

	// Unframework compiles `isDev` to `process.env.NODE_ENV` on some targets, and an app without Node's
	// types fails its type check on that.
	await test(`${framework}: no item needs Node's types`, () => {
		for (const name of expected) {
			const { files } = readJson<RegistryItem>(join(REGISTRY_DIR, framework, `${name}.json`));
			for (const { target, content } of files) {
				ok(
					!/\bprocess\.\w/.test(content),
					`${name}: ${target} reads \`process\`: move its \`isDev\` warning into the headless base`,
				);
			}
		}
	});

	await test(`${framework}: an item names the other items it carries`, () => {
		const requires = (name: string) =>
			readJson<RegistryItem>(join(REGISTRY_DIR, framework, `${name}.json`)).meta.requires;
		deepStrictEqual(requires("button"), ["spinner"]);
		deepStrictEqual(requires("checkbox-group"), ["checkbox", "checkbox-group-item"]);
		deepStrictEqual(requires("checkbox-group-item"), ["checkbox"]);
		deepStrictEqual(requires("spinner"), []);
	});

	await test(`${framework}: the combobox item holds the Select's recipe, which it wears`, () => {
		const { files } = readJson<RegistryItem>(join(REGISTRY_DIR, framework, "combobox.json"));
		ok(
			files.some(({ path }) => path === "components/select/styled/ISelect.styleframe.ts"),
			"ISelect.styleframe.ts is missing",
		);
	});

	await test(`${framework}: the time-picker item holds the recipes its field wears`, () => {
		const { files } = readJson<RegistryItem>(join(REGISTRY_DIR, framework, "time-picker.json"));
		const paths = new Set(files.map(({ path }) => path));
		for (const path of [
			"components/select/styled/ISelect.styleframe.ts",
			"components/combobox/styled/ICombobox.styleframe.ts",
			"components/time-picker/styled/ITimePicker.styleframe.ts",
		]) {
			ok(paths.has(path), `${path} is missing`);
		}
	});

	await test(`${framework}: the accordion item holds the Accordion and its section`, () => {
		const item = readJson<RegistryItem>(join(REGISTRY_DIR, framework, "accordion.json"));
		deepStrictEqual(item.meta.requires, ["accordion-item"]);
	});

	await test(`${framework}: the dropdown-menu item holds the menu and its six parts`, () => {
		const item = readJson<RegistryItem>(join(REGISTRY_DIR, framework, "dropdown-menu.json"));
		const parts = [
			"dropdown-menu-checkbox-item",
			"dropdown-menu-group",
			"dropdown-menu-item",
			"dropdown-menu-radio-group",
			"dropdown-menu-radio-item",
			"dropdown-menu-separator",
		];
		deepStrictEqual(item.meta.requires, parts);
		const stems = new Set(
			item.files.map(({ path }) => posix.basename(path).split(".")[0]!.toLowerCase()),
		);
		for (const name of ["dropdown-menu", ...parts]) {
			const stem = framework === "angular" ? `i-${name}` : `i${name.replaceAll("-", "")}`;
			ok(stems.has(stem), `dropdown-menu doesn't hold ${stem}`);
		}
		// A part carries the menu it goes in, for its look, but not the other parts.
		const own = readJson<RegistryItem>(join(REGISTRY_DIR, framework, "dropdown-menu-item.json"));
		deepStrictEqual(own.meta.requires, ["dropdown-menu"]);
	});

	await test(`${framework}: the toolbar item holds its separator, and each has the look`, () => {
		const item = readJson<RegistryItem>(join(REGISTRY_DIR, framework, "toolbar.json"));
		deepStrictEqual(item.meta.requires, ["toolbar-separator"]);
		const own = readJson<RegistryItem>(join(REGISTRY_DIR, framework, "toolbar-separator.json"));
		for (const { files } of [item, own]) {
			ok(files.some(({ target }) => target.endsWith("/toolbar/styled/IToolbar.styleframe.ts")));
		}
	});

	await test(`${framework}: the context-menu item holds the menu and the Dropdown Menu's six parts`, () => {
		const { files, meta } = readJson<RegistryItem>(
			join(REGISTRY_DIR, framework, "context-menu.json"),
		);
		// The menu gives them its look through the Dropdown Menu's own file, so that comes along.
		deepStrictEqual(meta.requires, [
			"dropdown-menu",
			"dropdown-menu-checkbox-item",
			"dropdown-menu-group",
			"dropdown-menu-item",
			"dropdown-menu-radio-group",
			"dropdown-menu-radio-item",
			"dropdown-menu-separator",
		]);
		for (const path of [
			"components/context-menu/styled/IContextMenu.styleframe.ts",
			"components/dropdown-menu/styled/IDropdownMenu.styleframe.ts",
		]) {
			ok(
				files.some((file) => file.path === path),
				`context-menu doesn't hold ${path}`,
			);
		}
	});
}

await test("fails on an import that isn't in the build", async () => {
	const dir = mkdtempSync(join(tmpdir(), "inkline-registry-"));
	try {
		const files = {
			"index.ts": 'export { default as IButton } from "./components/button/styled/IButton";\n',
			"components/button/styled/IButton.tsx": 'import { gone } from "../gone";\n',
		};
		for (const [file, content] of Object.entries(files)) {
			mkdirSync(dirname(join(dir, file)), { recursive: true });
			writeFileSync(join(dir, file), content);
		}
		await rejects(buildItems(dir, []), /gone: no emitted file/);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

await test("fails on a dependency the catalog doesn't have", () => {
	throws(() => catalogRange("@styleframe/nothing"), /@styleframe\/nothing/);
});
