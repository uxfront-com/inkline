import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useTagGroupRecipe } from "./index";

function render(options?: { focus?: boolean }) {
	const s = styleframe();
	if (options?.focus === false) {
		s.variable("color.primary", "#007a99");
		s.variable("color.text", "#0f172a");
	} else {
		useDesignTokensPreset(s);
		useModifiersPreset(s);
		useUtilitiesPreset(s);
	}
	const recipe = useTagGroupRecipe(s);
	return { recipe, css: consumeCSS(s.root, s.options) };
}

/** The block of one top-level rule, up to its closing brace. */
function block(css: string, selector: string): string {
	const start = css.indexOf(`\n${selector} {`);
	expect(start, selector).toBeGreaterThan(-1);
	return css.slice(start, css.indexOf("\n}", start));
}

const list = '.tag-group > [data-slot="list"]';
const empty = '.tag-group > [data-slot="empty"]';

describe("useTagGroupRecipe", () => {
	it("has one axis, size, from xs to xl, md by default", () => {
		const { recipe } = render();
		expect(Object.keys(recipe.variants!)).toEqual(["size"]);
		expect(Object.keys(recipe.variants!.size)).toEqual(["xs", "sm", "md", "lg", "xl"]);
		expect(recipe.defaultVariants).toEqual({ size: "md" });
	});

	it("gives each size a class the size tokens read", () => {
		const { recipe } = render();
		expect(recipe.compoundVariants!.map((cv) => cv.className)).toEqual([
			"-size-xs",
			"-size-sm",
			"-size-md",
			"-size-lg",
			"-size-xl",
		]);
	});

	it("tag-group/tokens registers the standard's five tokens, at zero specificity", () => {
		const { css } = render();
		for (const name of ["gap", "item--height", "row-gap", "empty--color", "empty--font-size"]) {
			expect(block(css, ":where(.tag-group)")).toContain(`--tag-group--${name}:`);
		}
	});

	it("tag-group/uses-tag sets none of the Tag's tokens and styles no tag", () => {
		const { css } = render();
		const own = css.slice(css.indexOf("\n:where(.tag-group)"));
		expect(own).not.toMatch(/--tag--/);
		expect(own).not.toMatch(/\.tag[^-]/);
	});

	it("tag-group/sizes sets each size's tag height and empty-state font size, in rem", () => {
		const { css } = render();
		expect(block(css, ":where(.tag-group)")).toContain("--tag-group--item--height: 1.5rem;");
		expect(block(css, ":where(.tag-group)")).toContain("--tag-group--empty--font-size: 0.75rem;");
		expect(block(css, ":where(.tag-group.-size-xs)")).toContain(
			"--tag-group--item--height: 1.125rem;",
		);
		expect(block(css, ":where(.tag-group.-size-xs)")).toContain(
			"--tag-group--empty--font-size: 0.6875rem;",
		);
		expect(block(css, ":where(.tag-group.-size-sm)")).toContain(
			"--tag-group--item--height: 1.25rem;",
		);
		expect(block(css, ":where(.tag-group.-size-lg)")).toContain(
			"--tag-group--item--height: 1.75rem;",
		);
		expect(block(css, ":where(.tag-group.-size-xl)")).toContain("--tag-group--item--height: 2rem;");
		expect(block(css, ":where(.tag-group.-size-xl)")).toContain(
			"--tag-group--empty--font-size: 0.875rem;",
		);
	});

	it("tag-group/row-gap keeps rows 24px less the tag's height apart, and 44px less it on a touch screen", () => {
		const { css } = render();
		expect(block(css, ":where(.tag-group)")).toContain(
			"--tag-group--row-gap: max(var(--tag-group--gap), calc(1.5rem - var(--tag-group--item--height)));",
		);
		expect(css).toMatch(
			/:where\(\.tag-group\) \{\s*@media \(any-pointer: coarse\) \{\s*--tag-group--row-gap: max\(var\(--tag-group--gap\), calc\(2\.75rem - var\(--tag-group--item--height\)\)\);/,
		);
		expect(block(css, list)).toContain("gap: var(--tag-group--row-gap) var(--tag-group--gap);");
	});

	it("tag-group/wrap and tag-group/mirrors-in-rtl wrap the list from the start edge, with no bullets", () => {
		const { css } = render();
		const rules = block(css, list);
		expect(rules).toContain("display: flex;");
		expect(rules).toContain("flex-wrap: wrap;");
		expect(rules).toContain("list-style: none;");
		expect(rules).not.toMatch(/justify-content|flex-direction|-(left|right)/);
		expect(block(css, '.tag-group [data-slot="item"]')).toContain("min-width: 0;");
		expect(block(css, '.tag-group [data-slot="item"]')).toContain("max-width: 100%;");
	});

	it("tag-group/stable-height makes the empty state as tall as a tag", () => {
		const { css } = render();
		expect(block(css, empty)).toContain("min-height: var(--tag-group--item--height);");
		expect(block(css, empty)).toContain("color: var(--tag-group--empty--color);");
		expect(block(css, empty)).toContain("font-size: var(--tag-group--empty--font-size);");
	});

	it("draws a 2px ring outside the list and the empty state when they hold focus", () => {
		const { css } = render();
		expect(block(css, `${list}, ${empty}`)).toMatch(
			/&:focus-visible \{\s*outline: 2px solid var\(--color--focus\);\s*outline-offset: 2px;/,
		);
	});

	it("falls back to the primary color for the ring without color.focus", () => {
		const { css } = render({ focus: false });
		expect(block(css, `${list}, ${empty}`)).toContain("outline: 2px solid var(--color--primary);");
	});

	it("tag-group/forced-colors draws the empty state's text and the rings in system colors", () => {
		const { css } = render();
		expect(css).toMatch(
			/\.tag-group > \[data-slot="empty"\] \{\s*@media \(forced-colors: active\) \{\s*color: CanvasText;/,
		);
		expect(block(css, `${list}:focus-visible, ${empty}:focus-visible`)).toMatch(
			/@media \(forced-colors: active\) \{\s*outline-color: Highlight;/,
		);
	});
});
