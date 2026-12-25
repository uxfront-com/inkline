import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";

import { useEmptyStateRecipe } from "./index";

function setup() {
	const s = styleframe();
	useDesignTokensPreset(s);
	const recipe = useEmptyStateRecipe(s);
	const selectors = s.root.children.filter((child): child is Selector => child.type === "selector");
	const rules = (query: string) => selectors.filter((rule) => rule.query === query);
	return {
		recipe,
		selectors,
		tokens: (query: string) =>
			Object.fromEntries(
				rules(query).flatMap((rule) => rule.variables.map(({ name, value }) => [name, value])),
			),
		forced: (query: string) =>
			rules(query)
				.flatMap((rule) => rule.children)
				.find(
					(child): child is AtRule =>
						child.type === "at-rule" && child.rule === "(forced-colors: active)",
				),
	};
}

const HEADING = '.empty-state > [data-slot="content"] > [data-slot="heading"]';

describe("useEmptyStateRecipe", () => {
	it("has a size, and no color or variant", () => {
		const { recipe } = setup();

		expect(recipe.name).toBe("empty-state");
		expect(recipe.variants).toEqual({ size: { sm: {}, md: {}, lg: {} } });
		expect(recipe.defaultVariants).toEqual({ size: "md" });
	});

	it("sets every token at zero specificity, so one class of yours wins", () => {
		const { selectors, tokens } = setup();
		const setting = selectors.filter((rule) => rule.variables.length > 0);

		expect(Object.keys(tokens(":where(.empty-state)")).sort()).toEqual([
			"empty-state.font-size",
			"empty-state.gap",
			"empty-state.heading.font-size",
			"empty-state.max-width",
			"empty-state.media.color",
			"empty-state.media.size",
			"empty-state.padding",
		]);
		expect(setting.filter(({ query }) => !/^:where\(.*\)$/.test(query))).toEqual([]);
	});

	it("empty-state/sizes gives each size its own space, text width, icon and heading", () => {
		const { tokens } = setup();
		const md = tokens(":where(.empty-state)");
		const sm = tokens(":where(.empty-state.-size-sm)");
		const lg = tokens(":where(.empty-state.-size-lg)");

		for (const name of ["gap", "heading.font-size", "max-width", "media.size", "padding"]) {
			const values = [sm, md, lg].map((size) => JSON.stringify(size[`empty-state.${name}`]));
			expect(new Set(values).size, name).toBe(3);
		}
	});

	it("empty-state/forced-colors takes the system's colors for the picture and the ring", () => {
		const { forced } = setup();

		expect(forced('.empty-state > [data-slot="media"]')?.declarations).toEqual({
			color: "CanvasText",
		});
		expect(forced(HEADING)?.children).toEqual([
			expect.objectContaining({
				query: "&:focus-visible",
				declarations: { outlineColor: "Highlight" },
			}),
		]);
	});
});
