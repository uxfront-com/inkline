import "@angular/compiler";
import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// Every component the built package exports must be compiled. A class the Angular compiler skips
// still reaches `dist/` as a plain decorator call. With the JIT compiler loaded, Angular's own
// `@Component` decorator still gives it a component definition, but one with no inputs, so the
// host's bindings never reach it. The input check is the one that catches that: never drop it.

interface ComponentReport {
	selectors: Array<string>;
	props: Array<string>;
	models: Array<string>;
	events: Array<string>;
}

interface ApiReport {
	entries: Record<string, Array<string>>;
	components: Record<string, ComponentReport>;
	directives: Record<string, { selectors: Array<string> }>;
	functions?: Array<string>;
}

interface ComponentDef {
	selectors: Array<Array<string>>;
	inputs: Record<string, unknown>;
	outputs: Record<string, string>;
}

const report: ApiReport = JSON.parse(readFileSync(new URL("api.json", import.meta.url), "utf8"));

const DIST = new URL("../dist/fesm2022/", import.meta.url);
const bundles: Record<string, string> = {
	".": "../dist/fesm2022/index.mjs",
	"./styled": "../dist/fesm2022/styled.mjs",
};

for (const [entry, names] of Object.entries(report.entries)) {
	describe(`the built ${entry} entry`, async () => {
		const bundle = bundles[entry];
		if (!bundle) {
			throw new Error(`api.json lists ${entry}, which this test doesn't load`);
		}
		const module: Record<string, unknown> = await import(bundle);

		const directives = names.filter((name) => name in report.directives);
		const functions = names.filter((name) => report.functions?.includes(name));
		const components = names.filter(
			(name) => !directives.includes(name) && !functions.includes(name),
		);

		// Partial mode, as Angular libraries ship: the app's own compiler links each declaration. A full
		// compile works only with the Angular version this package was built with.
		it("is compiled in partial mode", () => {
			const files = readdirSync(DIST).map((file) => readFileSync(new URL(file, DIST), "utf8"));
			expect(files.join("")).toContain("ɵɵngDeclareComponent");
			expect(files.join("")).not.toContain("ɵɵdefineComponent");
		});

		it.each(functions)("exports the function %s", (name) => {
			expect(typeof module[name]).toBe("function");
		});

		it.each(components)("compiles %s with every input, model and event", (name) => {
			const component = report.components[name];
			if (!component) {
				throw new Error(`api.json lists ${name} in ${entry} but has no report for it`);
			}
			const def = (module[name] as { ɵcmp?: ComponentDef } | undefined)?.ɵcmp;

			expect(def, `${name} has no component definition`).toBeDefined();
			expect(def!.selectors.flat()).toEqual(component.selectors);
			expect(Object.keys(def!.inputs).sort()).toEqual(
				[...component.props, ...component.models].sort(),
			);
			expect(Object.keys(def!.outputs).sort()).toEqual(
				[...component.events, ...component.models.map((model) => `${model}Change`)].sort(),
			);
		});

		it.each(directives)("compiles the slot directive %s", (name) => {
			const def = (module[name] as { ɵdir?: Pick<ComponentDef, "selectors"> } | undefined)?.ɵdir;

			expect(def, `${name} has no directive definition`).toBeDefined();
			expect(def!.selectors.map(([element, attribute]) => `${element}[${attribute}]`)).toEqual(
				report.directives[name]!.selectors,
			);
		});
	});
}
