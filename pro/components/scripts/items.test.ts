import { deepStrictEqual, ok, rejects } from "node:assert";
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
import { dirname, join } from "node:path";
import { after, test } from "node:test";

import { FRAMEWORKS } from "../../../ui/components/scripts/api-report.ts";
import type { RegistryItem } from "../../../ui/components/scripts/registry.ts";
import { carriedBehavior, familiesIn, proItems, SOURCE_DIR, stage } from "./items.ts";

const scratch = mkdtempSync(join(tmpdir(), "items-"));
after(() => rmSync(scratch, { recursive: true }));

/** Writes a source tree of the given files, and returns its folder. */
function tree(name: string, files: Record<string, string>): string {
	const dir = join(scratch, name);
	for (const [file, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, file)), { recursive: true });
		writeFileSync(join(dir, file), content);
	}
	return dir;
}

/** An item of the family `grid`, with these files. */
const item = (files: Record<string, string>): RegistryItem => ({
	$schema: "",
	name: "grid",
	type: "registry:item",
	dependencies: [],
	files: Object.entries(files).map(([path, content]) => ({
		path,
		type: "registry:file",
		target: path,
		content,
	})),
	meta: { requires: [] },
});

const free = tree("ui/src", {
	"components/table/styled/ITable.uf.tsx": "table",
	"components/table/examples/Table.example.uf.tsx": "example",
});

await test("stages Pro's components beside the free ones, with their functions from the package", async () => {
	const pro = tree("pro/src", {
		"components/grid/styled/IGrid.uf.tsx": `import ITable from "../../../../../ui/src/components/table/styled/ITable.uf.tsx";\nimport { sum } from "../headless/sum";\n`,
		"components/grid/headless/sum.ts": "export const sum = () => 1;",
		"components/grid/headless/sum.test.ts": "test",
		"components/grid/examples/Grid.example.uf.tsx": "example",
		"components/grid/family.ts": `export default { functions: [{ module: "headless/sum", values: ["sum"], types: ["Sum"] }] };`,
	});
	const staged = join(scratch, "staged");
	await stage(free, pro, staged);
	const read = (file: string) => readFileSync(join(staged, "components/grid", file), "utf8");
	deepStrictEqual(
		read("styled/IGrid.uf.tsx"),
		`import ITable from "../../table/styled/ITable.uf.tsx";\nimport { sum } from "../headless/sum";\n`,
	);
	deepStrictEqual(
		read("headless/sum.ts"),
		`export { sum } from "@inkline-pro/{target}";\nexport type { Sum } from "@inkline-pro/{target}";\n`,
	);
	deepStrictEqual(readdirSync(join(staged, "components/grid/headless")), ["sum.ts"]);
	for (const family of ["grid", "table"]) {
		ok(!existsSync(join(staged, "components", family, "examples")));
	}
});

await test("refuses a Pro family with a free one's name", async () => {
	const pro = tree("clash/src", { "components/table/styled/ITable.uf.tsx": "table" });
	await rejects(stage(free, pro, join(scratch, "clashed")), /table: a free family has this name/);
});

await test("keeps Pro's items and fills in the package's name", () => {
	const items = [
		item({
			"components/grid/styled/IGrid.tsx": "",
			"components/grid/headless/sum.ts": `export { sum } from "@inkline-pro/{target}";`,
		}),
		{ ...item({ "components/table/styled/ITable.tsx": "" }), name: "table" },
	];
	const [kept, ...others] = proItems(items, ["grid"], "vue");
	deepStrictEqual(others, []);
	deepStrictEqual(kept?.files[1]?.content, `export { sum } from "@inkline-pro/vue";`);
});

const LISTED = [
	{ name: "grid", functions: [{ module: "headless/sum", values: ["sum"], types: [] }] },
];
const REEXPORT = `export { sum } from "@inkline-pro/react";\n`;

await test("passes an item whose behavior is only imported", () => {
	const files = {
		"components/grid/headless/sum.ts": REEXPORT,
		"components/table/headless/a.ts": "a",
	};
	deepStrictEqual(carriedBehavior([item(files)], LISTED, "react"), []);
});

for (const [name, content] of Object.entries({
	"a plain module": "export const sum = () => 1;\n",
	"a re-export with code beside it": `${REEXPORT}export const more = 1;\n`,
	"a re-export of another module": `export { sum } from "./total";\n`,
	"an empty module": "",
})) {
	await test(`reports ${name} in headless/`, () => {
		deepStrictEqual(
			carriedBehavior([item({ "components/grid/headless/sum.ts": content })], LISTED, "react"),
			["react/grid: components/grid/headless/sum.ts"],
		);
	});
}

await test("reports a function the package doesn't have on this framework", () => {
	const files = { "components/grid/headless/sum.ts": `export { sum } from "@inkline-pro/astro";` };
	deepStrictEqual(carriedBehavior([item(files)], LISTED, "astro"), [
		"astro/grid: components/grid/headless/sum.ts",
	]);
});

for (const framework of FRAMEWORKS) {
	await test(`${framework}: one built item for each styled component, none with behavior`, () => {
		const dir = join(import.meta.dirname, "../dist/registry", framework);
		ok(existsSync(dir), `${dir} doesn't exist: run \`pnpm run registry\` first`);
		const styled = familiesIn(SOURCE_DIR).flatMap((family) =>
			readdirSync(join(SOURCE_DIR, "components", family, "styled")).filter((file) =>
				file.endsWith(".uf.tsx"),
			),
		);
		const items = readdirSync(dir)
			.filter((file) => file !== "index.json")
			.map((file) => readFileSync(join(dir, file), "utf8"));
		deepStrictEqual(items.length, styled.length);
		for (const source of items) {
			const { dependencies, files } = JSON.parse(source) as RegistryItem;
			ok(dependencies[0]?.startsWith(`@inkline-pro/${framework}@`));
			ok(!source.includes("{target}"));
			ok(files.some(({ content }) => content.includes(`from "@inkline-pro/${framework}"`)));
		}
	});
}
