import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useSelectRecipe } from "../select";
import { useComboboxRecipe } from "./index";

function render({ withSelect = false } = {}) {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useComboboxRecipe(s);
	if (withSelect) {
		useSelectRecipe(s);
	}
	return { recipe, css: consumeCSS(s.root, s.options) };
}

/** The block of one top-level rule, up to its closing brace. */
function block(css: string, selector: string): string {
	const start = css.indexOf(`\n${selector} {`);
	expect(start, selector).toBeGreaterThan(-1);
	return css.slice(start, css.indexOf("\n}", start));
}

describe("useComboboxRecipe", () => {
	it("has no axes of its own, since the Select's recipe on the same root has them", () => {
		const { recipe } = render();
		expect(Object.keys(recipe.variants ?? {})).toEqual([]);
	});

	it("combobox/shared-tokens sets only the standard's three tokens, at zero specificity", () => {
		const { css } = render();
		const defaults = block(css, ":where(.combobox)");
		expect(defaults.match(/--[\w-]+:/g)).toEqual([
			"--combobox--empty--padding-block:",
			"--combobox--empty--padding-inline:",
			"--combobox--empty--color:",
		]);
		expect(css).not.toMatch(/--select--[\w-]+:/);
	});

	it("combobox/shared-tokens reads only tokens the Select's recipe defines", () => {
		const own = render().css;
		const { css } = render({ withSelect: true });
		const read = new Set(own.match(/(?<=var\()--select--[\w-]+/g));
		expect(read.size).toBeGreaterThan(5);
		for (const token of read) {
			expect(css, token).toContain(`${token}:`);
		}
	});

	it("combobox/sizes makes the text's row as tall as the field, less its border", () => {
		const { css } = render();
		const input = block(css, ".combobox > input");
		expect(input).toContain("min-height: calc(var(--select--height) - 2px);");
		expect(input).toContain("font: inherit;");
	});

	it("combobox/visible-focus leaves the ring to the root", () => {
		const { css } = render({ withSelect: true });
		expect(block(css, ".combobox > input")).toContain("outline: none;");
		expect(block(css, '.select:has(> [data-slot="control"]:focus-visible)')).toContain(
			"outline: 2px solid var(--color--focus);",
		);
	});

	it("combobox/target-size gives the toggle a press of 24px, and 44px tall on a touch screen", () => {
		const { css } = render();
		expect(block(css, '.combobox > [data-slot="arrow"]::before')).toContain(
			"inset: min(0px, (var(--select--arrow--size) - 1.5rem) / 2);",
		);
		expect(css).toMatch(
			/any-pointer: coarse\) \{\s*inset-block: min\(0px, \(var\(--select--arrow--size\) - 2\.75rem\) \/ 2\);/,
		);
		expect(block(css, '.select.combobox > [data-slot="arrow"]')).toContain("pointer-events: auto;");
	});

	it("puts the tags on a row under the text", () => {
		const { css } = render();
		expect(css).toMatch(
			/\.select\.combobox > \[data-slot="tags"\],[^{]*\{\s*grid-area: 2 \/ 1;\s*padding-block: 0 0\.25rem;/,
		);
	});

	it("combobox/forced-colors gives the empty text a system color", () => {
		const { css } = render();
		expect(css).toMatch(/forced-colors: active\) \{\s*color: GrayText;/);
	});
});
