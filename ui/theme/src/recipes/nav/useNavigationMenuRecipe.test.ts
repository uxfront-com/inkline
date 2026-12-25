import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useNavItemRecipe, useNavigationMenuRecipe } from "./index";

/** The recipe's CSS, with the theme's presets. */
function render(): string {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useNavigationMenuRecipe(s);
	const css = consumeCSS(s.root, s.options);
	return css.slice(css.indexOf("\n:where(.navigation-menu) {"));
}

/** Every top-level rule about the navigation, as its selector and its body. */
function rules(css: string): Array<[selector: string, body: string]> {
	return [...css.matchAll(/^([^\s}@][^\n]*) \{\n([\s\S]*?)^\}/gm)]
		.map(([, selector, body]): [string, string] => [selector!, body!])
		.filter(([selector]) => selector.includes("navigation-menu"));
}

describe("useNavigationMenuRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const recipe = useNavigationMenuRecipe(styleframe());

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("navigation-menu");
	});

	it("navigation-menu/shared-vocabulary has the axes of the nav item's recipe, and its defaults", () => {
		const recipe = useNavigationMenuRecipe(styleframe());

		expect(Object.keys(recipe.variants!.color!)).toEqual(["light", "dark", "neutral"]);
		expect(Object.keys(recipe.variants!.variant!)).toEqual(["ghost", "link"]);
		expect(Object.keys(recipe.variants!.size!)).toEqual(["sm", "md", "lg"]);
		expect(recipe.defaultVariants).toEqual({ color: "neutral", variant: "ghost", size: "md" });
	});

	it("takes each size's text and padding from the nav item's recipe", () => {
		const s = styleframe();
		useDesignTokensPreset(s);
		useModifiersPreset(s);
		useUtilitiesPreset(s);
		const sizes = useNavItemRecipe(s).variants!.size as Record<string, Record<string, string>>;
		const css = render();
		for (const [size, target] of [
			["sm", ":where(.navigation-menu.-size-sm)"],
			["md", ":where(.navigation-menu)"],
			["lg", ":where(.navigation-menu.-size-lg)"],
		] as const) {
			const body = rules(css).find(([selector]) => selector === target)![1];
			const token = sizes[size]!.fontSize!.replace("@", "").replace(".", "--");
			expect(body).toContain(`--navigation-menu--font-size: var(--${token});`);
		}
	});

	it("registers the standard's tokens, at zero specificity", () => {
		const [, body] = rules(render()).find(([selector]) => selector === ":where(.navigation-menu)")!;
		const names = [...body.matchAll(/--navigation-menu--([\w-]+):/g)].map(([, name]) => name);
		expect(names.toSorted()).toEqual(
			[
				"font-size",
				"line-height",
				"color",
				"gap",
				"item--height",
				"item--padding",
				"item--radius",
				"icon--size",
				"hover--background",
				"active--background",
				"current--color",
				"current--thickness",
				"panel--offset",
				"panel--padding",
				"panel--radius",
				"panel--background",
				"panel--border-color",
				"panel--box-shadow",
				"group--width",
				"group--gap",
				"description--color",
			].toSorted(),
		);
	});

	it("sets a token anywhere else only at zero specificity, or for more contrast", () => {
		for (const [selector, body] of rules(render())) {
			if (selector.startsWith(":where(") || body.includes("(prefers-contrast: more)")) {
				continue;
			}
			expect(body, selector).not.toMatch(/--navigation-menu--[\w-]+:/);
		}
	});

	it("navigation-menu/target-size makes every link and button at least 24px in every size", () => {
		const heights = [...render().matchAll(/--navigation-menu--item--height: ([\d.]+)rem;/g)];
		expect(heights.map(([, height]) => Number(height) * 16)).toEqual([36, 28, 44]);
	});

	it("turns the arrow only for people who don't ask for less motion", () => {
		const moving = rules(render()).filter(([, body]) => body.includes("transition:"));
		expect(moving).toHaveLength(2);
		expect(moving[0]![1]).toMatch(/no-preference\) \{\s+transition: rotate/);
		expect(moving[1]![1]).toMatch(/reduce\) \{\s+transition: none !important/);
	});

	it("navigation-menu/forced-colors draws the panel's edge and the ring in system colors", () => {
		const forced = rules(render())
			.filter(([, body]) => body.includes("(forced-colors: active)"))
			.map(([, body]) => /(\S+: \w+);/.exec(body)![1]);
		expect(forced).toEqual([
			"border-color: CanvasText",
			"text-decoration-line: underline",
			"outline-color: Highlight",
		]);
	});

	it("navigation-menu/mirrors-in-rtl names no physical side", () => {
		for (const [selector, body] of rules(render())) {
			expect(body, selector).not.toMatch(/(?:^|[\s-])(?:left|right)\b/m);
		}
	});

	it("navigation-menu/leaving-closes hides only what no script has placed, once focus shows elsewhere", () => {
		const hiding = rules(render()).filter(([selector]) => selector.startsWith(":root"));
		expect(hiding).toHaveLength(1);
		for (const selector of hiding[0]![0].split(", ")) {
			expect(selector).toMatch(/^:root:has\(:focus-visible\) /);
			expect(selector).toMatch(/:popover-open:not\(\[data-side\]\)$/);
		}
	});

	it("falls back to the text's color and system colors where a project has none of the theme's tokens", () => {
		const s = styleframe();
		useNavigationMenuRecipe(s);
		const css = consumeCSS(s.root, s.options);
		expect(css).toContain("--navigation-menu--color: currentColor;");
		expect(css).toContain("--navigation-menu--panel--background: Canvas;");
		expect(css).toContain("outline: 2px solid currentColor;");
		expect(css.match(/var\(--(?!navigation-menu--)/)).toBeNull();
	});

	it("should filter variants, and drop the defaults they held", () => {
		const recipe = useNavigationMenuRecipe(styleframe(), { filter: { color: ["light"] } });

		expect(Object.keys(recipe.variants!.color!)).toEqual(["light"]);
		expect(recipe.defaultVariants?.color).toBeUndefined();
		expect(recipe.defaultVariants?.size).toBe("md");
	});
});
