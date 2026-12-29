import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useStepperRecipe } from "./index";

function setup() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useStepperRecipe(s);
	const selectors = s.root.children.filter((child): child is Selector => child.type === "selector");
	return { s, recipe, selectors };
}

/** The tokens a rule sets, by name. */
const tokens = (selectors: Array<Selector>, query: string) =>
	Object.fromEntries(
		selectors
			.filter((rule) => rule.query === query)
			.flatMap((rule) => rule.variables.map(({ name, value }) => [name, JSON.stringify(value)])),
	);

describe("useStepperRecipe", () => {
	it("has a color, an orientation and a size", () => {
		const { recipe } = setup();

		expect(recipe.name).toBe("stepper");
		expect(recipe.variants).toEqual({
			color: { primary: {}, neutral: {} },
			orientation: { horizontal: {}, vertical: {} },
			size: { sm: {}, md: {}, lg: {} },
		});
		expect(recipe.defaultVariants).toEqual({
			color: "primary",
			orientation: "horizontal",
			size: "md",
		});
	});

	it("sets every token at zero specificity, so one class of yours wins", () => {
		const { selectors } = setup();
		const setting = selectors.filter((rule) => rule.variables.length > 0);

		expect(Object.keys(tokens(selectors, ":where(.stepper)")).sort()).toEqual([
			"stepper.current.color",
			"stepper.done.background",
			"stepper.done.color",
			"stepper.error.background",
			"stepper.error.color",
			"stepper.error.note.color",
			"stepper.font-size",
			"stepper.gap",
			"stepper.line.color",
			"stepper.marker.border-color",
			"stepper.marker.size",
			"stepper.note.color",
			"stepper.note.font-size",
		]);
		expect(setting.filter(({ query }) => !/^:where\(.*\)$/.test(query))).toEqual([]);
	});

	it("stepper/target-size: no size has a mark under 24px, and each has its own", () => {
		const { selectors } = setup();
		const marks = [
			":where(.stepper.-size-sm)",
			":where(.stepper)",
			":where(.stepper.-size-lg)",
		].map((query) => Number.parseFloat(tokens(selectors, query)["stepper.marker.size"]!.slice(1)));

		expect(marks).toEqual([1.5, 1.75, 2.25]);
	});

	it("stepper/own-width: the two layouts meet at 40rem of its own width, with no gap between", () => {
		const { s } = setup();
		const css = consumeCSS(s.root, s.options);

		expect(css).toContain("container-type: inline-size;");
		expect(new Set(css.match(/@container [^{]+(?= \{)/g))).toEqual(
			new Set(["@container (width < 40rem)", "@container (width >= 40rem)"]),
		);
	});

	it("falls back to the text's color in a project with no color tokens", () => {
		const s = styleframe();
		for (const name of ["xs", "sm", "md"]) {
			s.variable(`font-size.${name}`, "1rem");
		}
		s.variable("font-weight.bold", "700");
		useStepperRecipe(s);
		const css = consumeCSS(s.root, s.options);

		expect(css).toContain("--stepper--done--background: currentColor;");
		expect(css).not.toContain("--color--");
	});
});
