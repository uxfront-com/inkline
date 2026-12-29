import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useNavbarRecipe } from "./index";

/** The recipe's CSS, with the theme's presets. */
function render(): string {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useNavbarRecipe(s);
	const css = consumeCSS(s.root, s.options);
	return css.slice(css.indexOf("\n:where(.navbar) {"));
}

/** Every top-level rule about the bar, as its selector and its body. */
function rules(css: string): Array<[selector: string, body: string]> {
	return [...css.matchAll(/^([^\s}@][^\n]*) \{\n([\s\S]*?)^\}/gm)]
		.map(([, selector, body]): [string, string] => [selector!, body!])
		.filter(([selector]) => selector.includes("navbar"));
}

describe("useNavbarRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const recipe = useNavbarRecipe(styleframe());

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("navbar");
	});

	it("has one axis, `color`, which follows the theme by default", () => {
		const recipe = useNavbarRecipe(styleframe());

		expect(Object.keys(recipe.variants!)).toEqual(["color"]);
		expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		expect(recipe.defaultVariants).toEqual({ color: "neutral" });
	});

	it("registers the standard's tokens, at zero specificity", () => {
		const [, body] = rules(render()).find(([selector]) => selector === ":where(.navbar)")!;
		const names = [...body.matchAll(/--navbar--([\w-]+):/g)].map(([, name]) => name);
		expect(new Set(names)).toEqual(
			new Set([
				"background",
				"color",
				"border-color",
				"min-height",
				"padding-block",
				"padding-inline",
				"gap",
				"max-width",
				"z-index",
				"search--min-width",
				"search--max-width",
				"search-toggle--size",
				"search-toggle--radius",
				"search-toggle--icon--size",
				"search-toggle--hover--background",
			]),
		);
	});

	it("sets a token anywhere else only at zero specificity, or for more contrast", () => {
		for (const [selector, body] of rules(render())) {
			if (selector.startsWith(":where(") || body.includes("(prefers-contrast: more)")) {
				continue;
			}
			expect(body, selector).not.toMatch(/--navbar--[\w-]+:/);
		}
	});

	it("navbar/no-motion moves nothing, and has no shadow", () => {
		for (const [selector, body] of rules(render())) {
			expect(body, selector).not.toMatch(
				/\b(?:transition|animation|transform|box-shadow|filter)\b/,
			);
		}
	});

	it("navbar/mirrors-in-rtl names no physical side", () => {
		for (const [selector, body] of rules(render())) {
			expect(body, selector).not.toMatch(/(?:^|[\s-])(?:left|right)\b/m);
		}
	});

	it("navbar/focus-visible clips nothing, so a focus ring shows whole", () => {
		for (const [selector, body] of rules(render())) {
			expect(body, selector).not.toMatch(/overflow(?:-[xy])?: (?!visible)/);
		}
	});

	it("navbar/leaves-room stays, and makes room for itself, only on a screen 30rem tall", () => {
		const staying = rules(render()).filter(([, body]) =>
			/position: sticky|scroll-(?:padding|margin)-top/.test(body),
		);
		expect(staying).toHaveLength(4);
		for (const [selector, body] of staying) {
			expect(selector).toContain('[data-position="sticky"]');
			expect(body.trim()).toMatch(/^@media \(height >= 30rem\) \{[^}]*\}$/);
		}
	});

	it("draws the hover line and the focus ring in system colors in forced colors", () => {
		const forced = rules(render())
			.filter(([, body]) => body.includes("(forced-colors: active)"))
			.map(([, body]) => /^\s*(outline: [^;]+);/m.exec(body)![1]);
		expect(forced).toEqual(["outline: 1px solid CanvasText", "outline: 2px solid Highlight"]);
	});

	it("falls back to the text's color and system colors where a project has none of the theme's tokens", () => {
		const s = styleframe();
		useNavbarRecipe(s);
		const css = consumeCSS(s.root, s.options);
		expect(css).toContain("--navbar--color: currentColor;");
		expect(css).toContain("--navbar--background: Canvas;");
		expect(css).toContain("outline: 2px solid currentColor;");
		expect(css.match(/var\(--(?!navbar--)/)).toBeNull();
	});

	it("should filter variants, and drop the default they held", () => {
		const recipe = useNavbarRecipe(styleframe(), { filter: { color: ["light"] } });

		expect(Object.keys(recipe.variants!.color)).toEqual(["light"]);
		expect(recipe.defaultVariants?.color).toBeUndefined();
	});
});
