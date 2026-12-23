import { styleframe } from "@styleframe/core";
import {
	useDesignTokensPreset,
	useGlobalPreset,
	useModifiersPreset,
	useUtilitiesPreset,
} from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useLinkRecipe } from "./index";

function render(options?: { defaultColors?: boolean; global?: boolean }) {
	const s = styleframe();
	if (options?.defaultColors === false) {
		s.variable("color.primary", "#007a99");
	} else {
		useDesignTokensPreset(s);
		if (options?.global) {
			useGlobalPreset(s);
		}
		useModifiersPreset(s);
		useUtilitiesPreset(s);
	}
	const recipe = useLinkRecipe(s);
	return { recipe, css: consumeCSS(s.root, s.options) };
}

/** Every top-level rule with this selector, joined, each up to its closing brace. */
function block(css: string, selector: string): string {
	const rules = css.split(`\n${selector} {`).slice(1);
	expect(rules.length, selector).toBeGreaterThan(0);
	return rules.map((rule) => rule.slice(0, rule.indexOf("\n}"))).join("\n");
}

const CURRENT = '.link[aria-current]:not([aria-current="false"], [aria-current=""])';

describe("useLinkRecipe", () => {
	it("has the standard's two axes, inline and primary by default", () => {
		const { recipe } = render();
		expect(Object.keys(recipe.variants!)).toEqual(["variant", "color"]);
		expect(Object.keys(recipe.variants!.variant)).toEqual(["inline", "standalone"]);
		expect(Object.keys(recipe.variants!.color)).toEqual(["primary", "neutral"]);
		expect(recipe.defaultVariants).toEqual({ variant: "inline", color: "primary" });
	});

	it("gives each variant and color a class its rules read", () => {
		const { recipe } = render();
		expect(recipe.compoundVariants!.map((cv) => cv.className)).toEqual([
			"-variant-inline",
			"-variant-standalone",
			"-color-primary",
			"-color-neutral",
		]);
	});

	it("link/tokens sets the standard's eight tokens at zero specificity", () => {
		const { css } = render();
		const root = block(css, ":where(.link)");
		for (const [name, value] of Object.entries({
			color: "var(--color--primary)",
			gap: "0.25em",
			"icon--size": "1em",
			height: "1.5rem",
			"underline--thickness": "1px",
			"underline--offset": "0.2em",
			"hover--underline--thickness": "2px",
			"current--underline--thickness": "3px",
		})) {
			expect(root).toContain(`--link--${name}: ${value};`);
		}
		expect(block(css, ":where(.link.-color-neutral)")).toContain("--link--color: currentColor;");
		expect(block(css, ":where(.link.-variant-standalone)")).toContain(
			"--link--hover--underline--thickness: 1px;",
		);
	});

	it("takes a lighter primary in the dark theme, before neutral's color", () => {
		const { css } = render();
		const dark = ':where(:is(.dark-theme, [data-theme="dark"]) .link)';
		expect(block(css, dark)).toContain("--link--color: var(--color--primary-400);");
		expect(css.indexOf(dark)).toBeLessThan(css.indexOf(":where(.link.-color-neutral)"));
	});

	it("falls back to the primary color where a project defines no other", () => {
		const { css } = render({ defaultColors: false });
		expect(block(css, ".link:focus-visible")).toContain(
			"outline: 2px solid var(--color--primary);",
		);
		expect(css).not.toContain("--color--primary-400");
	});

	it("leaves the global preset's own link variables as they were", () => {
		const s = styleframe();
		useDesignTokensPreset(s);
		useGlobalPreset(s);
		const read = () =>
			s.root.variables
				.filter(({ name }) => /^link\.(color|text-decoration|hover\.color)$/.test(name))
				.map(({ name, value }) => [name, value]);
		const before = read();
		expect(before.length).toBeGreaterThan(0);
		useLinkRecipe(s);
		expect(read()).toEqual(before);
	});

	it("keeps its own color when the global preset's a:hover applies", () => {
		const { css } = render({ global: true });
		expect(block(css, ":where(.link)")).toContain("--link--hover--color: var(--link--color);");
	});

	it("link/underlined underlines a link at rest, and standalone only where its place shows it", () => {
		const { css } = render();
		expect(block(css, ".link")).toContain("text-decoration-line: underline;");
		expect(block(css, ".link.-variant-standalone")).toContain("text-decoration-line: none;");
	});

	it("link/target-size gives a standalone link at least its height, both ways", () => {
		const { css } = render();
		const standalone = block(css, ".link.-variant-standalone");
		expect(standalone).toContain("min-width: var(--link--height);");
		expect(standalone).toContain("padding-block: max(0px, (var(--link--height) - 1lh) / 2);");
	});

	it("link/hover changes the underline alone, inside @media (hover: hover)", () => {
		const { css } = render();
		const hover = block(css, ".link[href]:hover");
		expect(hover).toMatch(/^\s*@media \(hover: hover\) \{/);
		expect(hover).toContain("text-decoration-thickness: var(--link--hover--underline--thickness);");
		expect(hover).not.toMatch(/[\s;{]color:|font|padding|border/);
	});

	it("link/current-look thickens the current page's underline, after hover's", () => {
		const { css } = render();
		expect(block(css, CURRENT)).toContain(
			"text-decoration-thickness: var(--link--current--underline--thickness);",
		);
		expect(css.indexOf(`\n${CURRENT} {`)).toBeGreaterThan(css.indexOf("\n.link[href]:hover {"));
	});

	it("link/focus-visible draws a 2px outline, 2px outside the link", () => {
		const { css } = render();
		const focus = block(css, ".link:focus-visible");
		expect(focus).toContain("outline: 2px solid var(--color--focus);");
		expect(focus).toContain("outline-offset: 2px;");
	});

	it("link/forced-colors draws focus in Highlight", () => {
		const { css } = render();
		expect(block(css, ".link:focus-visible")).toMatch(
			/@media \(forced-colors: active\) \{\s*outline-color: Highlight;/,
		);
	});

	it("link/mirrors-in-rtl puts the icons' gaps on logical sides", () => {
		const { css } = render();
		expect(block(css, '.link > [data-slot="leading"]')).toContain(
			"margin-inline-end: var(--link--gap);",
		);
		expect(block(css, '.link > [data-slot="trailing"]')).toContain(
			"margin-inline-start: var(--link--gap);",
		);
		expect(css).not.toMatch(/\.link[^{]*\{[^}]*(padding|margin)-(left|right)/);
	});

	it("link/native-element looks like plain text without an href", () => {
		const { css } = render();
		const placeholder = block(css, ".link:not([href])");
		expect(placeholder).toContain("color: inherit;");
		expect(placeholder).toContain("text-decoration-line: none;");
	});
});
