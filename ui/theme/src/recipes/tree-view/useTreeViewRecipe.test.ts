import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useTreeViewRecipe } from "./index";

function render(options?: { focus?: boolean }) {
	const s = styleframe();
	if (options?.focus === false) {
		for (const [name, value] of [
			["color.primary", "#007a99"],
			["color.text", "#0f172a"],
			["color.white", "#ffffff"],
			["font-size.xs", "0.75rem"],
			["font-size.sm", "0.875rem"],
			["font-size.md", "1rem"],
			["border-radius.sm", "0.125rem"],
			["border-radius.md", "0.25rem"],
		] as const) {
			s.variable(name, value);
		}
	} else {
		useDesignTokensPreset(s);
		useModifiersPreset(s);
		useUtilitiesPreset(s);
	}
	const recipe = useTreeViewRecipe(s);
	return { recipe, css: consumeCSS(s.root, s.options) };
}

/** The block of one top-level rule, up to its closing brace. */
function block(css: string, selector: string): string {
	const start = css.indexOf(`\n${selector} {`);
	expect(start, selector).toBeGreaterThan(-1);
	return css.slice(start, css.indexOf("\n}", start));
}

/** Everything the recipe adds, past the presets' own rules. */
const own = (css: string) => css.slice(css.indexOf("\n:where(.tree-view)"));

const row = '.tree-view [role="treeitem"]';
const picked = '.tree-view :is([aria-selected="true"], [aria-current="page"])';
const chevron = '[data-slot="toggle"]::before';

describe("useTreeViewRecipe", () => {
	it("has one axis, size, sm, md and lg, md by default", () => {
		const { recipe } = render();
		expect(Object.keys(recipe.variants!)).toEqual(["size"]);
		expect(Object.keys(recipe.variants!.size)).toEqual(["sm", "md", "lg"]);
		expect(recipe.defaultVariants).toEqual({ size: "md" });
		expect(recipe.compoundVariants!.map((cv) => cv.className)).toEqual([
			"-size-sm",
			"-size-md",
			"-size-lg",
		]);
	});

	it("registers the standard's 16 tokens, each at zero specificity", () => {
		const { css } = render();
		const tokens = [...block(css, ":where(.tree-view)").matchAll(/--tree-view--([\w-]+):/g)].map(
			([, name]) => name,
		);
		expect(tokens).toEqual([
			"item--min-height",
			"font-size",
			"indent",
			"gap",
			"item--radius",
			"item--hover--background",
			"item--selected--background",
			"mark--color",
			"mark--width",
			"toggle--size",
			"guide--color",
			"check--border-color",
			"check--fill",
			"check--color",
			"status--color",
			"duration",
		]);
		// A token set anywhere else would beat a class of the page's own.
		const setters = own(css)
			.split("\n}")
			.filter((rule) => /\s--tree-view--[\w-]+: /.test(rule))
			.map((rule) => rule.trim().split(" {")[0]);
		expect(setters).toHaveLength(5);
		for (const selector of setters) {
			expect(selector).toMatch(/^:where\(/);
		}
	});

	it("tree-view/target-size keeps every row at least 24px tall, the chevron and the box 24px wide, and a touch row 44px tall at each size", () => {
		const { css } = render();
		expect(block(css, ":where(.tree-view)")).toContain("--tree-view--item--min-height: 1.75rem;");
		expect(block(css, ":where(.tree-view.-size-sm)")).toContain(
			"--tree-view--item--min-height: 1.5rem;",
		);
		expect(block(css, ":where(.tree-view.-size-lg)")).toContain(
			"--tree-view--item--min-height: 2.25rem;",
		);
		expect(block(css, ":where(.tree-view)")).toContain("--tree-view--toggle--size: 1.5rem;");
		const touch = css.search(
			/:where\(\.tree-view\) \{\s*@media \(any-pointer: coarse\) \{\s*--tree-view--item--min-height: 2\.75rem;/,
		);
		// After the sizes, which are no more specific, so it wins at each one.
		expect(touch).toBeGreaterThan(css.indexOf(":where(.tree-view.-size-lg)"));
	});

	it("tree-view/resizable sizes everything but the lines in rem or em", () => {
		const { css } = render();
		for (const [, value] of own(css).matchAll(/([\d.]+px)/g)) {
			expect(["1px", "2px", "-2px"]).toContain(value);
		}
	});

	it("tree-view/names-wrap breaks a name anywhere, and never cuts it off", () => {
		const { css } = render();
		const label = block(css, '.tree-view [data-slot="label"]');
		expect(label).toContain("min-width: 0;");
		expect(label).toContain("overflow-wrap: anywhere;");
		expect(own(css)).not.toMatch(/overflow: |text-overflow|white-space|line-clamp/);
	});

	it("tree-view/follows-direction names no left or right side, and mirrors the chevron", () => {
		const { css } = render();
		expect(own(css).slice(0, own(css).indexOf(".dark-theme, "))).not.toMatch(
			/(margin|padding|border|inset)-(left|right)|\n\s*(left|right):/,
		);
		expect(block(css, `.tree-view ${chevron}`)).toContain("rotate: 45deg;");
		expect(block(css, `.tree-view:dir(rtl) ${chevron}`)).toContain("rotate: 225deg;");
		expect(block(css, `.tree-view [aria-expanded="true"] > ${chevron}`)).toContain(
			"rotate: 135deg;",
		);
	});

	it("tree-view/reduced-motion turns the chevron only when people haven't asked for less motion", () => {
		const { css } = render();
		expect(own(css).match(/transition/g)).toHaveLength(1);
		expect(block(css, `.tree-view ${chevron}`)).toMatch(
			/@media \(prefers-reduced-motion: no-preference\) \{\s*transition: rotate var\(--tree-view--duration\);/,
		);
	});

	it("tree-view/focus-visible draws the ring inside the row, where nothing can cut it off", () => {
		const { css } = render();
		expect(block(css, `${row}:focus-visible`)).toContain("outline: 2px solid var(--color--focus);");
		expect(block(css, `${row}:focus-visible`)).toContain("outline-offset: -2px;");
	});

	it("falls back to the primary color for the ring in a project with no focus color", () => {
		const { css } = render({ focus: false });
		expect(block(css, `${row}:focus-visible`)).toContain(
			"outline: 2px solid var(--color--primary);",
		);
	});

	it("tree-view/selected-mark marks what's picked with a bar, hovered or not", () => {
		const { css } = render();
		expect(block(css, `${picked}::before`)).toContain(
			"border-inline-start: var(--tree-view--mark--width) solid var(--tree-view--mark--color);",
		);
		expect(block(css, `${picked}, ${picked}:hover`)).toContain(
			"background: var(--tree-view--item--selected--background);",
		);
	});

	it("tree-view/forced-colors gives the mark, the box and the ring a system color", () => {
		const { css } = render();
		const forced = [
			...css.matchAll(/\n([^\n]+) \{\s*@media \(forced-colors: active\) \{([^}]+)\}/g),
		]
			.filter(([, selector]) => selector!.startsWith(".tree-view"))
			.map(([, selector, rules]) => `${selector} ${rules!.replaceAll(/\s+/g, " ").trim()}`);
		const check = '[data-slot="check"]';
		const filled = `.tree-view :is([aria-checked="true"], [aria-checked="mixed"]) > ${check}`;
		expect(forced).toContain(`${picked}::before border-color: Highlight;`);
		expect(forced).toContain(`.tree-view ${check}::before border-color: CanvasText;`);
		expect(forced).toContain(
			`${filled}::before forced-color-adjust: none; border-color: Highlight; background: Highlight;`,
		);
		expect(forced).toContain(`${filled}::after border-color: HighlightText;`);
		expect(forced).toContain(`${row}:focus-visible outline-color: Highlight;`);
	});
});
