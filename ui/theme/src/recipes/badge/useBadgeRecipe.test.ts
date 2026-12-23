import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useBadgeRecipe } from "./index";

function render() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useBadgeRecipe(s);
	return { recipe, css: consumeCSS(s.root, s.options) };
}

/** The block of one top-level rule, up to its closing brace. */
function block(css: string, selector: string): string {
	const start = css.indexOf(`\n${selector} {`);
	expect(start, selector).toBeGreaterThan(-1);
	return css.slice(start, css.indexOf("\n}", start));
}

const HIDDEN =
	'.badge > [data-slot="accessible-label"], .badge[data-icon-only] > [data-slot="label"]';

describe("useBadgeRecipe", () => {
	it("keeps its three axes and its defaults", () => {
		const { recipe } = render();
		expect(Object.keys(recipe.variants!)).toEqual(["color", "variant", "size"]);
		expect(Object.keys(recipe.variants!.size)).toEqual(["xs", "sm", "md", "lg", "xl"]);
		expect(recipe.defaultVariants).toEqual({ color: "neutral", variant: "solid", size: "sm" });
	});

	it("badge/tokens reads nine tokens, and sets none, so one class of yours wins", () => {
		const { css } = render();
		const read = new Set([...css.matchAll(/var\((--badge--[a-z-]+)/g)].map(([, name]) => name));
		expect(read).toEqual(
			new Set([
				"--badge--background",
				"--badge--border-color",
				"--badge--color",
				"--badge--font-size",
				"--badge--gap",
				"--badge--height",
				"--badge--icon--size",
				"--badge--padding",
				"--badge--radius",
			]),
		);
		expect(css).not.toMatch(/--badge--[a-z-]+:/);
	});

	it("badge/resizable sets each size's min-height in rem, and no height", () => {
		const { recipe } = render();
		const heights = Object.values(recipe.variants!.size).map((size) => size.minHeight);
		expect(heights).toEqual([
			"var(--badge--height, 1.125rem)",
			"var(--badge--height, 1.25rem)",
			"var(--badge--height, 1.5rem)",
			"var(--badge--height, 1.75rem)",
			"var(--badge--height, 2rem)",
		]);
		expect(recipe.base).not.toHaveProperty("height");
	});

	it("badge/one-line keeps its text on one line, and never shrinks or cuts it", () => {
		const { recipe } = render();
		expect(recipe.base).toMatchObject({ whiteSpace: "nowrap", flexShrink: "0" });
		expect(recipe.base).not.toHaveProperty("overflow");
	});

	it("badge/hidden-text hides the accessible label from view, inside the badge", () => {
		const { css, recipe } = render();
		expect(recipe.base).toMatchObject({ position: "relative" });
		expect(block(css, HIDDEN)).toContain("position: absolute;");
		expect(block(css, HIDDEN)).toContain("clip-path: inset(50%);");
	});
});
