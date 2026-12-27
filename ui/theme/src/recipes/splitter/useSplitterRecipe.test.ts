import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useSplitterRecipe } from "./useSplitterRecipe";

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	return s;
}

describe("useSplitterRecipe", () => {
	const s = createInstance();
	const recipe = useSplitterRecipe(s);
	const css = consumeCSS(s.root, s.options);

	/** The first rule whose selector is `selector`, up to its closing brace. */
	function rule(selector: string): string {
		const start = css.indexOf(`\n${selector} {`);
		expect(start, selector).toBeGreaterThan(-1);
		return css.slice(start, css.indexOf("\n}", start));
	}

	it("has a color, and no size or variant", () => {
		expect(recipe.name).toBe("splitter");
		expect(Object.keys(recipe.variants!)).toEqual(["color"]);
		expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		expect(recipe.defaultVariants).toEqual({ color: "neutral" });
	});

	it("splitter/coarse-target-size: gives a coarse pointer a grip and buttons of 44px", () => {
		expect(rule(":where(.splitter)")).toContain("--splitter--grip--size: 1.5rem");
		expect(css).toMatch(
			/:where\(\.splitter\) \{\s*@media \(any-pointer: coarse\) \{\s*--splitter--grip--size: 2\.75rem;/,
		);
	});

	it("splitter/target-size: rounds only what's drawn, since a round corner takes no press", () => {
		const rounded = [...css.matchAll(/\n([^\n{}]+) \{[^{}]*border-radius:/g)]
			.map(([, selector = ""]) => selector)
			.filter((selector) => selector.startsWith(".splitter"));
		expect(rounded.map((selector) => selector.split(" > ").at(-1))).toEqual([
			'[data-slot="grip"]::before',
			'[data-slot="grip"]::after',
			"button::before",
		]);
	});

	it("splitter/resizable-text: is sized in rem, apart from its lines", () => {
		const sizes = rule(":where(.splitter)").match(/--(size|length|height|gap): [^;]+/g) ?? [];
		expect(sizes.filter((size) => size.endsWith("px"))).toEqual(["--size: 1px"]);
	});

	it("splitter/no-motion: moves at once, with no transition and no animation", () => {
		const own = css.slice(css.indexOf(":where(.splitter)"), css.lastIndexOf(".splitter"));
		expect(own).not.toMatch(/transition|animation/);
	});

	it("splitter/forced-colors: names the system's color for what a background draws, in each state", () => {
		const handle = '.splitter > [data-slot="panels"] > [data-slot="handle"]';
		const forced = (selector: string, color: string) =>
			`\n${selector} {\n\t@media (forced-colors: active) {\n\t\tbackground: ${color};`;
		for (const state of ["", ":hover", ":active"]) {
			const bar = `${handle}${state} > [data-slot="grip"]::before`;
			expect(css).toContain(forced(bar, "ButtonText"));
			// After the state's own color, or that one would win.
			expect(css.lastIndexOf(`\n${bar} {`)).toBe(css.indexOf(forced(bar, "ButtonText")));
		}
		expect(css).toContain(
			forced(`${handle} > button:not([aria-disabled="true"]):hover::before`, "ButtonFace"),
		);
	});

	it("falls back to the primary color for the ring in a project with no focus color", () => {
		const theme = createInstance();
		theme.root.variables = theme.root.variables.filter(({ name }) => name !== "color.focus");
		useSplitterRecipe(theme);
		expect(consumeCSS(theme.root, theme.options)).toContain(
			"outline: 2px solid var(--color--primary)",
		);
	});
});
