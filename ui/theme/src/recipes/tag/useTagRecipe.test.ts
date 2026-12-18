import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useTagRecipe } from "./index";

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
	const recipe = useTagRecipe(s);
	return { recipe, css: consumeCSS(s.root, s.options) };
}

/** The block of one top-level rule, up to its closing brace. */
function block(css: string, selector: string): string {
	const start = css.indexOf(`\n${selector} {`);
	expect(start, selector).toBeGreaterThan(-1);
	return css.slice(start, css.indexOf("\n}", start));
}

describe("useTagRecipe", () => {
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

	it("tag/tokens registers the standard's eleven tokens", () => {
		const { css } = render();
		for (const name of [
			"height",
			"padding",
			"gap",
			"radius",
			"font-size",
			"background",
			"color",
			"border-color",
			"icon--size",
			"link--border-color",
			"hover--background",
		]) {
			expect(block(css, ":where(.tag)")).toContain(`--tag--${name}:`);
		}
	});

	it("tag/sizes and tag/resizable set each size's min-height in rem, at zero specificity", () => {
		const { css } = render();
		expect(block(css, ":where(.tag)")).toContain("--tag--height: 1.5rem;");
		expect(block(css, ":where(.tag.-size-xs)")).toContain("--tag--height: 1.125rem;");
		expect(block(css, ":where(.tag.-size-sm)")).toContain("--tag--height: 1.25rem;");
		expect(block(css, ":where(.tag.-size-lg)")).toContain("--tag--height: 1.75rem;");
		expect(block(css, ":where(.tag.-size-xl)")).toContain("--tag--height: 2rem;");
		expect(block(css, ".tag")).toContain("min-height: var(--tag--height);");
		expect(block(css, ".tag")).not.toMatch(/\n\theight:/);
	});

	it("tag/mirrors-in-rtl uses logical properties for its padding and the icon's gap", () => {
		const { css } = render();
		expect(block(css, ".tag")).toContain("padding-inline: var(--tag--padding);");
		expect(block(css, '.tag > [data-slot="leading"]')).toContain(
			"margin-inline-end: var(--tag--gap);",
		);
		expect(block(css, '.tag:has(> [data-slot="remove"])')).toContain("padding-inline-end: 0;");
		expect(css).not.toMatch(/\.tag[^{]*\{[^}]*(padding|margin)-(left|right)/);
	});

	it("tag/truncate keeps a long label on one line with an ellipsis", () => {
		const { css } = render();
		const label = block(css, '.tag > [data-slot="label"]');
		expect(label).toContain("white-space: nowrap;");
		expect(label).toContain("text-overflow: ellipsis;");
		expect(label).toContain("overflow: hidden;");
	});

	it("tag/target-size gives the link and the remove button 24px to press, and 44px on a touch screen", () => {
		const { css } = render();
		expect(block(css, '.tag > [data-slot="label"] a')).toContain(
			"inset-block: min(0px, (var(--tag--height) - 1.5rem) / 2);",
		);
		expect(block(css, '.tag > [data-slot="remove"]')).toContain(
			"inset: calc(min(0px, (var(--tag--height) - 1.5rem) / 2) - 1px);",
		);
		expect(block(css, '.tag > [data-slot="label"] a::before')).toMatch(
			/@media \(any-pointer: coarse\) \{\s*inset-block: min\(0px, \(var\(--tag--height\) - 2\.75rem\) \/ 2\);/,
		);
		expect(block(css, '.tag > [data-slot="remove"]::before')).toMatch(
			/@media \(any-pointer: coarse\) \{\s*inset-block: calc\(min\(0px, \(var\(--tag--height\) - 2\.75rem\) \/ 2\) - 1px\);/,
		);
	});

	it("tag/focus-visible draws a 2px ring on the link and the remove button", () => {
		const { css } = render();
		expect(block(css, '.tag > [data-slot="label"] a')).toMatch(
			/&:focus-visible::after \{\s*outline: 2px solid var\(--color--focus\);\s*outline-offset: 2px;/,
		);
		expect(block(css, '.tag > [data-slot="remove"]')).toMatch(
			/&:focus-visible \{\s*outline: 2px solid currentColor;\s*outline-offset: -2px;/,
		);
	});

	it("falls back to the primary color for the link's ring without color.focus", () => {
		const { css } = render({ focus: false });
		expect(block(css, '.tag > [data-slot="label"] a')).toContain(
			"outline: 2px solid var(--color--primary);",
		);
	});

	it("shows hover only where a pointer hovers", () => {
		const { css } = render();
		for (const selector of [
			'.tag:has(> [data-slot="label"] a[href]:hover)',
			'.tag > [data-slot="label"] a[href]:hover',
			'.tag > [data-slot="remove"]:hover',
		]) {
			expect(block(css, selector)).toMatch(/^\n[^\n]+\{\s*@media \(hover: hover\)/);
		}
	});

	it("tag/link-distinct gives a link tag a border, at full strength with more contrast", () => {
		const { css } = render();
		expect(block(css, '.tag:has(> [data-slot="label"] a)')).toContain(
			"--tag--border-color: var(--tag--link--border-color);",
		);
		expect(css).toMatch(
			/:where\(\.tag\) \{\s*@media \(prefers-contrast: more\) \{\s*--tag--link--border-color: currentColor;/,
		);
	});

	it("tag/forced-colors draws the border, the ring and the disabled state in system colors", () => {
		const { css } = render();
		expect(css).toMatch(
			/\.tag \{\s*@media \(forced-colors: active\) \{\s*border: 1px solid CanvasText;/,
		);
		expect(css).toContain("outline-color: Highlight;");
		expect(css).toMatch(
			/\.tag\[data-disabled\] \{\s*@media \(forced-colors: active\) \{\s*border-color: GrayText;\s*color: GrayText;\s*opacity: 1;/,
		);
	});
});
