import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDarkModifier, useDesignTokensPreset, useForcedColorsModifier } from "@styleframe/theme";

import { useToastRecipe, useToasterRecipe } from "./index";

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	for (const name of [
		"display",
		"gridTemplateColumns",
		"alignItems",
		"gap",
		"borderWidth",
		"borderStyle",
		"boxShadow",
		"fontSize",
		"lineHeight",
		"overflowWrap",
	]) {
		s.utility(name, ({ value }) => ({ [name]: value }));
	}
	useDarkModifier(s);
	useForcedColorsModifier(s);
	return s;
}

type Styleframe = ReturnType<typeof styleframe>;

const rules = (s: Styleframe, query: string) =>
	s.root.children.filter(
		(child): child is Selector => child.type === "selector" && child.query === query,
	);
const declarations = (s: Styleframe, query: string) =>
	Object.fromEntries(rules(s, query).flatMap((rule) => Object.entries(rule.declarations)));
const atRules = (s: Styleframe, query: string) =>
	rules(s, query)
		.flatMap((rule) => rule.children)
		.filter((child): child is AtRule => child.type === "at-rule");

/** Each toast, as the recipe reaches it from the stack. */
const T = '.toaster [data-slot="toast"]';

describe("useToastRecipe", () => {
	it("is the toast recipe, with no axes", () => {
		const recipe = useToastRecipe(createInstance());

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("toast");
		expect(recipe.variants).toEqual({});
	});

	it("lays the parts out on one row, the message taking the room", () => {
		const s = createInstance();
		useToastRecipe(s);

		expect(s.root.children.some((child) => child.type === "selector")).toBe(true);
		expect(declarations(s, T)).toMatchObject({
			padding: "var(--toast--padding)",
			borderRadius: "var(--toast--radius)",
		});
	});

	it.each(["success", "warning", "error"])(
		"toast/type-not-color colors the border and the icon of a %s toast",
		(type) => {
			const s = createInstance();
			useToastRecipe(s);

			expect(declarations(s, `${T}[data-type="${type}"]`)).toHaveProperty("borderColor");
			expect(declarations(s, `${T}[data-type="${type}"] > [data-slot="icon"]`)).toHaveProperty(
				"color",
			);
		},
	);

	it("toast/type-not-color says the type, but doesn't show it", () => {
		const s = createInstance();
		useToastRecipe(s);

		expect(declarations(s, `${T} [data-slot="type"]`)).toMatchObject({
			position: "absolute",
			clipPath: "inset(50%)",
		});
	});

	it("toast/reduced-motion slides only with no preference, and only fades with less motion", () => {
		const s = createInstance();
		useToastRecipe(s);
		const queries = atRules(s, T).map((rule) => rule.identifier === "media" && rule.rule);

		expect(queries).toEqual(
			expect.arrayContaining([
				"(prefers-reduced-motion: no-preference)",
				"(prefers-reduced-motion: reduce)",
				"(prefers-contrast: more)",
			]),
		);
		const reduced = atRules(s, T).find((rule) => rule.rule === "(prefers-reduced-motion: reduce)");
		expect(JSON.stringify(reduced)).not.toContain("translate");
	});
});

describe("useToasterRecipe", () => {
	it("is the toaster recipe, with no axes", () => {
		const recipe = useToasterRecipe(createInstance());

		expect(recipe.name).toBe("toaster");
		expect(recipe.variants).toEqual({});
	});

	it("toast/placement puts the stack in the bottom inline-end corner, 24rem wide at most", () => {
		const s = createInstance();
		useToasterRecipe(s);

		expect(declarations(s, ".toaster")).toMatchObject({ "--toast--width": "24rem" });
		expect(declarations(s, ".toaster[popover]")).toMatchObject({
			position: "fixed",
			insetInlineEnd: "max(var(--toast--offset--inline-end), env(safe-area-inset-right))",
			width: "min(var(--toast--width), 100vw - 2 * var(--toast--offset--inline-end))",
		});
		expect(declarations(s, ".toaster[popover]").insetBlockEnd).toContain("--toast--keyboard-inset");
	});

	it("lays the toasts out in a column, with no list markers", () => {
		const s = createInstance();
		useToasterRecipe(s);

		expect(declarations(s, '.toaster > [data-slot="list"]')).toMatchObject({
			display: "flex",
			flexDirection: "column",
			listStyle: "none",
		});
	});
});
