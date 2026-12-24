import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";

import { useAlertRecipe } from "./index";

function setup() {
	const s = styleframe();
	useDesignTokensPreset(s);
	const recipe = useAlertRecipe(s);
	const rules = (query: string) =>
		s.root.children.filter(
			(child): child is Selector => child.type === "selector" && child.query === query,
		);
	return {
		s,
		recipe,
		declarations: (query: string) =>
			Object.fromEntries(rules(query).flatMap((rule) => Object.entries(rule.declarations))),
		tokens: (query: string) =>
			Object.fromEntries(
				rules(query).flatMap((rule) => rule.variables.map(({ name, value }) => [name, value])),
			),
		media: (query: string, condition: string) =>
			rules(query)
				.flatMap((rule) => rule.children)
				.find((child): child is AtRule => child.type === "at-rule" && child.rule === condition),
	};
}

describe("useAlertRecipe", () => {
	it("has a variant and a size, and no color, which comes from the type", () => {
		const { recipe } = setup();

		expect(recipe.name).toBe("alert");
		expect(Object.keys(recipe.variants ?? {})).toEqual(["variant", "size"]);
		expect(recipe.variants).toMatchObject({
			variant: { outline: {}, soft: {}, subtle: {} },
			size: { sm: {}, md: {}, lg: {} },
		});
		expect(recipe.defaultVariants).toEqual({ variant: "subtle", size: "md" });
	});

	it("sets every token at zero specificity, so one class of yours wins", () => {
		const { s, tokens } = setup();
		const setting = s.root.children.filter(
			(child): child is Selector => child.type === "selector" && child.variables.length > 0,
		);

		expect(Object.keys(tokens(":where(.alert)")).sort()).toEqual([
			"alert.background",
			"alert.border-color",
			"alert.font-size",
			"alert.gap",
			"alert.icon.color",
			"alert.icon.size",
			"alert.padding",
			"alert.radius",
		]);
		expect(setting.filter(({ query }) => !/^:where\(.*\)$/.test(query))).toEqual([]);
	});

	it("alert/more-contrast draws the border in the text color, after every rule that sets it", () => {
		const { s } = setup();
		const setsBorder = s.root.children
			.filter((child): child is Selector => child.type === "selector")
			.map((rule) =>
				JSON.stringify(rule.variables.map(({ name }) => name)).includes("border-color"),
			);
		const contrast = s.root.children
			.filter((child): child is Selector => child.type === "selector")
			.findIndex((rule) =>
				rule.children.some(
					(child) => child.type === "at-rule" && child.rule === "(prefers-contrast: more)",
				),
			);

		expect(contrast).toBeGreaterThan(setsBorder.lastIndexOf(true));
	});

	it("alert/forced-colors draws the border and the icon in the system's text color", () => {
		const { media } = setup();

		expect(media(".alert", "(forced-colors: active)")?.declarations).toEqual({
			borderColor: "CanvasText",
		});
		expect(media('.alert > [data-slot="icon"]', "(forced-colors: active)")?.declarations).toEqual({
			color: "CanvasText",
		});
	});

	it("alert/right-to-left names no left or right side", () => {
		const { s } = setup();
		const alert = s.root.children.filter(
			(child): child is Selector => child.type === "selector" && child.query.includes(".alert"),
		);

		expect(alert.length).toBeGreaterThan(0);
		expect(
			alert
				.flatMap((rule) => Object.keys(rule.declarations))
				.filter((name) => /left|right/i.test(name)),
		).toEqual([]);
	});
});
