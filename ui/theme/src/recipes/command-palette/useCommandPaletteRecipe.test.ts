import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { COMMAND_PALETTE_TOKENS, useCommandPaletteRecipe } from "./index";

function render() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useCommandPaletteRecipe(s);
	return { recipe, css: consumeCSS(s.root, s.options) };
}

/** The block of one top-level rule, up to its closing brace. */
function block(css: string, selector: string): string {
	const start = css.indexOf(`\n${selector} {`);
	expect(start, selector).toBeGreaterThan(-1);
	return css.slice(start, css.indexOf("\n}", start));
}

describe("useCommandPaletteRecipe", () => {
	it("has no axes of its own, since the Dialog's recipe on the same element has them", () => {
		const { recipe } = render();
		expect(Object.keys(recipe.variants ?? {})).toEqual([]);
	});

	it("command-palette/tokens sets the standard's tokens at zero specificity, and none of the Dialog's", () => {
		const { css } = render();
		const defaults = block(css, ":where(.command-palette)");
		expect(defaults.match(/--[\w-]+(?=:)/g)).toEqual(
			Object.keys(COMMAND_PALETTE_TOKENS).map(
				(name) => `--command-palette--${name.replaceAll(".", "--")}`,
			),
		);
		expect(css).not.toMatch(/--dialog--[\w-]+:/);
	});

	it("command-palette/above-keyboard fits the panel in the room the component measures", () => {
		const { css } = render();
		const panel = block(css, ".dialog.command-palette");
		expect(panel).toContain("margin-block: var(--command-palette--offset) auto;");
		expect(panel).toContain(
			"max-height: calc(var(--command-palette--room, 100dvh) - var(--command-palette--offset) - 1rem);",
		);
	});

	it("command-palette/fits-screen lets the list scroll, and not the Dialog's body", () => {
		const { css } = render();
		expect(block(css, '.dialog.command-palette > [data-slot="body"]')).toContain(
			"overflow: visible;",
		);
		expect(block(css, '.command-palette [data-slot="list"]')).toContain("overflow-y: auto;");
	});

	it("command-palette/target-size and no-zoom-on-focus make room for a finger, in 16px text", () => {
		const { css } = render();
		expect(css).toMatch(
			/any-pointer: coarse\) \{\s*--command-palette--control--height: 2\.75rem;\s*--command-palette--control--font-size: max\(1rem, 16px\);\s*--command-palette--option--min-height: 2\.75rem;/,
		);
	});

	it("command-palette/mirrors-in-rtl turns the Back button's arrow", () => {
		const { css } = render();
		expect(block(css, '.command-palette [data-slot="back"]:dir(rtl) svg')).toContain(
			"scale: -1 1;",
		);
	});

	it("command-palette/forced-colors gives the highlight and a disabled command system colors", () => {
		const { css } = render();
		expect(css).toMatch(/forced-colors: active\) \{\s*outline-color: Highlight;/);
		expect(css).toMatch(/forced-colors: active\) \{\s*color: GrayText;\s*opacity: 1;/);
	});
});
