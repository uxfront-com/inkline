import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";

import { useFormRecipe } from "./index";

function setup() {
	const s = styleframe();
	useDesignTokensPreset(s);
	const recipe = useFormRecipe(s);
	const selectors = s.root.children.filter((child): child is Selector => child.type === "selector");
	return {
		recipe,
		selectors,
		rule: (query: string) => selectors.find((rule) => rule.query === query),
		gap: (query: string) =>
			selectors
				.filter((rule) => rule.query === query)
				.flatMap((rule) => rule.variables.map(({ name, value }) => [name, value])),
	};
}

describe("useFormRecipe", () => {
	it("has a size, and no color or variant", () => {
		const { recipe } = setup();

		expect(recipe.name).toBe("form");
		expect(recipe.variants).toEqual({ size: { sm: {}, md: {}, lg: {} } });
		expect(recipe.defaultVariants).toEqual({ size: "md" });
	});

	it("gives each size its own space, in rem", () => {
		const { gap } = setup();

		expect(gap(":where(.form.-size-sm)")).toEqual([["form.gap", "1rem"]]);
		expect(gap(":where(.form)")).toEqual([["form.gap", "1.5rem"]]);
		expect(gap(":where(.form.-size-lg)")).toEqual([["form.gap", "2rem"]]);
	});

	it("sets its token at zero specificity, so one class of yours wins", () => {
		const { selectors } = setup();
		const setting = selectors.filter((rule) => rule.variables.length > 0);

		expect(setting).toHaveLength(3);
		expect(setting.filter(({ query }) => !/^:where\(.*\)$/.test(query))).toEqual([]);
	});

	it("form/says-result takes an empty status out of the flow, and never hides it", () => {
		const { rule } = setup();
		const status = rule('.form > [data-slot="status"]');

		expect(status?.children).toEqual([
			expect.objectContaining({ query: "&:empty", declarations: { position: "absolute" } }),
		]);
		expect(status?.declarations).not.toHaveProperty("display");
	});
});
