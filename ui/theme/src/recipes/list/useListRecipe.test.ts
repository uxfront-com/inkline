import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";

import { useListRecipe } from "./index";

function setup() {
	const s = styleframe();
	useDesignTokensPreset(s);
	const recipe = useListRecipe(s);
	const selectors = s.root.children.filter((child): child is Selector => child.type === "selector");
	const rules = (query: string) => selectors.filter((rule) => rule.query === query);
	return {
		recipe,
		selectors,
		rules,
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

const ROW = '.list > [data-slot="item"]';

describe("useListRecipe", () => {
	it("has a size and lines, and no color or variant", () => {
		const { recipe } = setup();

		expect(recipe.name).toBe("list");
		expect(recipe.variants).toEqual({
			size: { sm: {}, md: {}, lg: {} },
			divided: { true: {}, false: {} },
		});
		expect(recipe.defaultVariants).toEqual({ size: "md", divided: "false" });
	});

	it("sets every token of the standard at zero specificity, so one class of yours wins", () => {
		const { selectors, tokens } = setup();
		const setting = selectors.filter((rule) => rule.variables.length > 0);

		expect(Object.keys(tokens(":where(.list)")).sort()).toEqual([
			"list.current.color",
			"list.divider.color",
			"list.font-size",
			"list.gap",
			"list.media.size",
			"list.muted-color",
			"list.padding",
			"list.radius",
		]);
		expect(setting.filter(({ query }) => !/^:where\(.*\)$/.test(query))).toEqual([]);
	});

	it("list/sizes gives each size its own space, text and icon", () => {
		const { tokens } = setup();
		const [sm, md, lg] = [".list.-size-sm", ".list", ".list.-size-lg"].map((target) =>
			tokens(`:where(${target})`),
		);

		for (const name of ["font-size", "gap", "media.size", "padding"]) {
			const values = [sm, md, lg].map((size) => JSON.stringify(size![`list.${name}`]));
			expect(new Set(values).size, name).toBe(3);
		}
	});

	it("list/dividers draws a line as a border between rows, only with `divided`", () => {
		const { selectors } = setup();
		const lines = selectors.filter(({ declarations }) => "borderBlockStart" in declarations);

		expect(lines.map(({ query }) => query)).toEqual([
			'.list.-divided > [data-slot="item"] + [data-slot="item"]',
		]);
	});

	it("list/forced-colors gives the current row alone a bar, in the system's color", () => {
		const { selectors, forced } = setup();
		const bars = selectors.filter(({ declarations }) => "borderInlineStart" in declarations);

		expect(bars.map(({ query }) => query)).toEqual([`${ROW}[data-current]::before`]);
		expect(forced(`${ROW}[data-current]::before`)?.declarations).toEqual({
			borderInlineStartColor: "Highlight",
		});
	});
});
