import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useCarouselRecipe } from "./useCarouselRecipe";

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	return s;
}

describe("useCarouselRecipe", () => {
	const s = createInstance();
	const recipe = useCarouselRecipe(s);
	const css = consumeCSS(s.root, s.options);

	/** The first rule whose selector is `selector`, up to its closing brace. */
	function rule(selector: string): string {
		const start = css.indexOf(`\n${selector} {`);
		expect(start, selector).toBeGreaterThan(-1);
		return css.slice(start, css.indexOf("\n}", start));
	}

	it("has a color and a size, and no variant", () => {
		expect(recipe.name).toBe("carousel");
		expect(Object.keys(recipe.variants!)).toEqual(["color", "size"]);
		expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		expect(Object.keys(recipe.variants!.size)).toEqual(["sm", "md", "lg"]);
		expect(recipe.defaultVariants).toEqual({ color: "neutral", size: "md" });
	});

	it("carousel/slide-width: sets every token of the standard at zero specificity", () => {
		const tokens = rule(":where(.carousel)");
		for (const name of [
			"gap",
			"slide--width",
			"slide--gap",
			"list--padding",
			"list--radius",
			"control--size",
			"control--radius",
			"control--border-color",
			"control--hover--background",
			"control--disabled--opacity",
			"icon--size",
			"count--color",
			"count--font-size",
			"count--min-width",
		]) {
			expect(tokens).toContain(`--carousel--${name}: `);
		}
	});

	it("carousel/before-script: scrolls and snaps with no script, and stays on the page at its end", () => {
		const list = rule('.carousel > [data-slot="list"]');
		expect(list).toContain("overflow-x: auto");
		expect(list).toContain("scroll-snap-type: x mandatory");
		expect(list).toContain("overscroll-behavior-x: contain");
		expect(rule('.carousel > [data-slot="list"] > [data-slot="slide"]')).toContain(
			"scroll-snap-align: start",
		);
	});

	it("carousel/focus-in-view: holds the snap to the slide with focus only until the buttons are there", () => {
		expect(
			rule(
				'.carousel:not(:has(> [data-slot="header"] > [data-slot="controls"])) > [data-slot="list"]:has(> li :focus-visible) > li:not(:has(:focus-visible))',
			),
		).toContain("scroll-snap-align: none");
	});

	it("carousel/coarse-target-size: gives a coarse pointer buttons of 44px", () => {
		expect(css).toMatch(
			/:where\(\.carousel\.-size-sm, \.carousel\.-size-md\) \{\s*@media \(any-pointer: coarse\) \{\s*--carousel--control--size: 2\.75rem;/,
		);
		expect(rule(":where(.carousel.-size-lg)")).toContain("--carousel--control--size: 2.75rem");
	});

	it("falls back to the primary color for the ring in a project with no focus color", () => {
		const theme = createInstance();
		theme.root.variables = theme.root.variables.filter(({ name }) => name !== "color.focus");
		useCarouselRecipe(theme);
		expect(consumeCSS(theme.root, theme.options)).toContain(
			"outline: 2px solid var(--color--primary)",
		);
	});
});
