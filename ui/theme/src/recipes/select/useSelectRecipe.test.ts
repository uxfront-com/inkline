import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useSelectRecipe } from "./index";

function render() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useSelectRecipe(s);
	return { recipe, css: consumeCSS(s.root, s.options) };
}

/** The block of one top-level rule, up to its closing brace. */
function block(css: string, selector: string): string {
	const start = css.indexOf(`\n${selector} {`);
	expect(start, selector).toBeGreaterThan(-1);
	return css.slice(start, css.indexOf("\n}", start));
}

/** The standard's 41 tokens, from the Select's contract. */
const TOKENS = [
	"height",
	"padding",
	"gap",
	"font-size",
	"radius",
	"border-color",
	"background",
	"icon--size",
	"leading--color",
	"value--placeholder-color",
	"arrow--size",
	"arrow--color",
	"panel--offset",
	"panel--padding",
	"panel--max-height",
	"panel--radius",
	"panel--border-color",
	"panel--background",
	"panel--box-shadow",
	"option--padding-block",
	"option--padding-inline",
	"option--radius",
	"option--color",
	"option--hover--background",
	"option--selected--background",
	"option--selected--font-weight",
	"option--disabled--opacity",
	"tag--height",
	"tag--padding",
	"tag--radius",
	"tag--font-size",
	"tag--background",
	"tag--color",
	"tag--icon--size",
	"group-label--padding-block",
	"group-label--padding-inline",
	"group-label--font-size",
	"group-label--font-weight",
	"group-label--color",
	"separator--color",
	"separator--margin",
];

describe("useSelectRecipe", () => {
	it("select/same-names has the Input's axes and names, neutral, default and md by default", () => {
		const { recipe } = render();
		expect(Object.keys(recipe.variants!)).toEqual(["color", "variant", "size"]);
		expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		expect(Object.keys(recipe.variants!.variant)).toEqual(["default", "soft", "ghost"]);
		expect(Object.keys(recipe.variants!.size)).toEqual(["xs", "sm", "md", "lg", "xl"]);
		expect(recipe.defaultVariants).toEqual({ color: "neutral", variant: "default", size: "md" });
	});

	it("gives each color, variant and size a class its tokens read", () => {
		const { recipe } = render();
		expect(recipe.compoundVariants!.map((cv) => cv.className)).toEqual([
			"-color-light",
			"-color-dark",
			"-color-neutral",
			"-variant-default",
			"-variant-soft",
			"-variant-ghost",
			"-size-xs",
			"-size-sm",
			"-size-md",
			"-size-lg",
			"-size-xl",
		]);
	});

	it("select/tokens sets the standard's 41 tokens at zero specificity", () => {
		const { css } = render();
		expect(TOKENS).toHaveLength(41);
		const defaults = block(css, ":where(.select)");
		for (const name of TOKENS) {
			expect(defaults).toContain(`--select--${name}:`);
		}
	});

	it("select/sizes gives each size the Input's height, as a min-height in rem", () => {
		const { css } = render();
		expect(block(css, ":where(.select)")).toContain("--select--height: 2.25rem;");
		for (const [size, height] of [
			["xs", "1.5rem"],
			["sm", "2rem"],
			["lg", "2.5rem"],
			["xl", "3rem"],
		]) {
			expect(block(css, `:where(.select.-size-${size})`)).toContain(`--select--height: ${height};`);
		}
		expect(block(css, ".select")).toContain("min-height: var(--select--height);");
		expect(block(css, ".select")).not.toMatch(/\n\theight:/);
	});

	it("select/no-hydration-mismatch paints the <select> only while it's the control, and the button keeps its place", () => {
		const { css } = render();
		const native = block(css, ".select > select");
		expect(native).toContain("position: absolute;");
		expect(native).toContain("opacity: 0;");
		expect(native).toContain("appearance: none;");
		expect(native).not.toContain("display: none");
		expect(block(css, '.select > select[data-slot="control"]')).toContain("opacity: 1;");
		expect(
			block(css, '.select:has(> select[data-slot="control"]) > button[role="combobox"]'),
		).toContain("visibility: hidden;");
	});

	it("select/focus-visible rings the field, and outlines the highlighted option", () => {
		const { css } = render();
		expect(block(css, '.select:has(> [data-slot="control"]:focus-visible)')).toContain(
			"outline: 2px solid var(--color--focus);",
		);
		expect(block(css, '.select [data-slot="option"][data-active="true"]')).toContain(
			"outline: 2px solid var(--color--focus);",
		);
	});

	it("select/not-colour-alone shows a selected option with a check mark and a heavier weight", () => {
		const { css } = render();
		expect(block(css, '.select [data-slot="option"][aria-selected="true"]')).toContain(
			"font-weight: var(--select--option--selected--font-weight);",
		);
		expect(
			block(css, '.select [data-slot="option"][aria-selected="true"] > [data-slot="check"]'),
		).toContain("visibility: visible;");
	});

	it("select/target-size gives each option 24px, and the field and options 44px on a touch screen", () => {
		const { css } = render();
		expect(block(css, '.select [data-slot="option"]')).toContain("min-height: 1.5rem;");
		expect(css).toMatch(
			/\.select \[data-slot="option"\] \{\s*@media \(any-pointer: coarse\) \{\s*min-height: 2\.75rem;/,
		);
		expect(css).toMatch(
			/\.select > button\[role="combobox"\]::after \{\s*@media \(any-pointer: coarse\) \{[^}]*inset-block: min\(0px, \(var\(--select--height\) - 2\.75rem\) \/ 2 - 1px\);/,
		);
	});

	it("select/touch-text-size keeps the text at 16px or more on a touch screen", () => {
		const { css } = render();
		expect(css).toMatch(
			/\.select \{\s*@media \(any-pointer: coarse\) \{\s*font-size: max\(var\(--select--font-size\), 1rem\);/,
		);
	});

	it("select/reduced-motion animates the arrow and the panel only with no preference", () => {
		const { css } = render();
		expect(block(css, '.select > [data-slot="arrow"]')).not.toContain("transition");
		expect(css).toMatch(
			/\.select > \[data-slot="arrow"\] \{\s*@media \(prefers-reduced-motion: no-preference\) \{\s*transition: rotate/,
		);
		expect(css).toMatch(
			/\[data-slot="panel"\]:popover-open \{\s*@media \(prefers-reduced-motion: no-preference\) \{\s*transition: opacity/,
		);
	});

	it("select/forced-colors keeps focus, the highlight and disabled options visible", () => {
		const { css } = render();
		expect(css).toMatch(
			/\[data-slot="option"\]\[data-active="true"\] \{\s*@media \(forced-colors: active\) \{\s*outline-color: Highlight;/,
		);
		expect(css).toMatch(
			/\[data-slot="option"\]\[aria-disabled="true"\] \{\s*@media \(forced-colors: active\) \{\s*color: GrayText;/,
		);
		expect(css).toMatch(
			/\.select > \[data-slot="panel"\] \{\s*@media \(forced-colors: active\) \{\s*border-color: CanvasText;/,
		);
	});

	it("select/stable-size draws the invalid border inside, and changes no size on hover or focus", () => {
		const { css } = render();
		expect(block(css, '.select:has(> [data-slot="control"][aria-invalid="true"])')).toContain(
			"box-shadow: inset 0 0 0 1px var(--select--border-color);",
		);
		expect(css).not.toMatch(/:(hover|focus-visible)[^{]*\{[^}]*(border-width|padding|height):/);
	});

	it("gives the tags the Select's tag tokens, and scopes the leading icon to the field", () => {
		const { css } = render();
		expect(block(css, '.select > [data-slot="tags"] > .tag')).toContain(
			"--tag--height: var(--select--tag--height);",
		);
		expect(css).not.toMatch(/\.select \[data-slot="leading"\]/);
	});

	it("mirrors in RTL with logical properties only", () => {
		const { css } = render();
		const select = css.slice(css.indexOf(":where(.select)"));
		expect(select).not.toMatch(/(padding|margin)-(left|right)|\b(left|right):/);
	});
});
