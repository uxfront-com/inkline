import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useToolbarRecipe } from "./index";

function render() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useToolbarRecipe(s);
	return { recipe, css: consumeCSS(s.root, s.options) };
}

/** The block of one top-level rule, up to its closing brace. */
function block(css: string, selector: string): string {
	const start = css.indexOf(`\n${selector} {`);
	expect(start, selector).toBeGreaterThan(-1);
	return css.slice(start, css.indexOf("\n}", start));
}

describe("useToolbarRecipe", () => {
	it("has one axis, orientation, horizontal by default, with a class for each", () => {
		const { recipe } = render();
		expect(Object.keys(recipe.variants!)).toEqual(["orientation"]);
		expect(Object.keys(recipe.variants!.orientation)).toEqual(["horizontal", "vertical"]);
		expect(recipe.defaultVariants).toEqual({ orientation: "horizontal" });
		expect(recipe.compoundVariants!.map((cv) => cv.className)).toEqual([
			"-orientation-horizontal",
			"-orientation-vertical",
		]);
	});

	it("registers the standard's three tokens, at zero specificity", () => {
		const { css } = render();
		const tokens = block(css, ":where(.toolbar)");
		expect(tokens).toContain("--toolbar--gap: 0.5rem;");
		expect(tokens).toContain("--toolbar--separator--color: var(--color--gray-450);");
		expect(tokens).toContain("--toolbar--separator--thickness: 1px;");
	});

	it("toolbar/wraps wraps a row, and runs a column down in one line as wide as its tools", () => {
		const { css } = render();
		expect(block(css, ".toolbar")).toContain("flex-wrap: wrap;");
		expect(block(css, ".toolbar")).toContain("gap: var(--toolbar--gap);");
		const column = block(css, ".toolbar.-orientation-vertical");
		expect(column).toContain("flex-flow: column nowrap;");
		expect(column).toContain("width: fit-content;");
	});

	it("toolbar/focus-visible and toolbar/mirrors-in-rtl clip nothing and name no physical side", () => {
		const { css } = render();
		const own = css.slice(css.indexOf("\n:where(.toolbar)"));
		expect(own).not.toContain("overflow");
		expect(own).not.toMatch(/-(left|right)/);
	});

	it("toolbar/forced-colors draws the separator with a border, across the way the bar runs", () => {
		const { css } = render();
		const row = block(css, ".toolbar-separator");
		expect(row).toContain("border: 0 solid var(--toolbar--separator--color);");
		expect(row).toContain("border-inline-start-width: var(--toolbar--separator--thickness);");
		expect(row).not.toContain("background");
		const column = block(css, ".toolbar.-orientation-vertical .toolbar-separator");
		expect(column).toContain("border-inline-start-width: 0;");
		expect(column).toContain("border-block-start-width: var(--toolbar--separator--thickness);");
	});
});
