import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";

import { useGridRecipe } from "./index";

/** Every property that takes a color, but not `auto-fill` or another value that only looks like one. */
const COLORS = /(^|-)(color|background|fill|stroke)(-|$)|^(border|outline)|shadow$/;

function setup() {
	const s = styleframe();
	useDesignTokensPreset(s);
	const recipe = useGridRecipe(s);
	const selectors = s.root.children.filter((child): child is Selector => child.type === "selector");
	const rules = (query: string) => selectors.filter((rule) => rule.query === query);
	return {
		recipe,
		selectors,
		declared: (query: string) =>
			Object.assign({}, ...rules(query).map((rule) => rule.declarations)) as Record<
				string,
				unknown
			>,
		tokens: (query: string) =>
			Object.fromEntries(
				rules(query).flatMap((rule) => rule.variables.map(({ name, value }) => [name, value])),
			),
		printed: (query: string) =>
			rules(query)
				.flatMap((rule) => rule.children)
				.find((child): child is AtRule => child.type === "at-rule" && child.rule === "print")
				?.declarations,
	};
}

const ITEMS = ":where(.layout-grid > *)";

describe("useGridRecipe", () => {
	it("has three axes, and as many medium columns as fit by default", () => {
		const { recipe } = setup();

		expect(recipe.name).toBe("layout-grid");
		expect(recipe.variants).toEqual({
			columns: { fit: {}, 2: {}, 3: {}, 4: {}, "aside-start": {}, "aside-end": {} },
			columnWidth: { sm: {}, md: {}, lg: {} },
			gap: { none: {}, sm: {}, md: {}, lg: {} },
		});
		expect(recipe.defaultVariants).toEqual({ columns: "fit", columnWidth: "md", gap: "md" });
	});

	it("gives each value a class of its own", () => {
		const { recipe } = setup();

		expect(recipe.compoundVariants?.map(({ className }) => className)).toEqual([
			"-columns-fit",
			"-columns-2",
			"-columns-3",
			"-columns-4",
			"-columns-aside-start",
			"-columns-aside-end",
			"-column-width-sm",
			"-column-width-md",
			"-column-width-lg",
			"-gap-none",
			"-gap-sm",
			"-gap-md",
			"-gap-lg",
		]);
	});

	it("takes a limit in its options, so TypeScript knows 2, 3 and 4", () => {
		const s = styleframe();
		useDesignTokensPreset(s);
		// `check-types` fails here when the keys are numbers, which the types leave out.
		const recipe = useGridRecipe(s, {
			defaultVariants: { columns: "3" },
			filter: { columns: ["2", "3", "4"] },
		});

		expect(recipe.defaultVariants?.columns).toBe("3");
		expect(Object.keys(recipe.variants?.columns ?? {})).toEqual(["2", "3", "4"]);
	});

	it("takes a list's margin, padding and bullets away", () => {
		const { declared } = setup();

		expect(declared(".layout-grid")).toMatchObject({
			margin: "0",
			padding: "0",
			listStyle: "none",
		});
	});

	it("keeps a token your project has already set", () => {
		const s = styleframe();
		useDesignTokensPreset(s);
		const names = ["layout-grid.column-width", "layout-grid.gap", "layout-grid.columns"];
		for (const name of names) {
			s.variable(name, "1px");
		}
		useGridRecipe(s);

		const kept = s.root.variables.filter(({ name }) => names.includes(name));
		expect(kept.map(({ value }) => value)).toEqual(names.map(() => "1px"));
	});

	it("sets every token at zero specificity, so one class of yours wins", () => {
		const { selectors, tokens } = setup();
		const setting = selectors.filter((rule) => rule.variables.length > 0);

		expect(setting.length).toBeGreaterThan(0);
		expect(setting.filter(({ query }) => !/^:where\(.*\)$/.test(query))).toEqual([]);
		// A grid in a grid sets its own, or it would take the outer one's.
		expect(Object.keys(tokens(":where(.layout-grid)"))).toEqual([
			"layout-grid.column-width",
			"layout-grid.gap",
		]);
	});

	it("layout/relative-widths sets each smallest column in rem", () => {
		const { tokens } = setup();
		const width = (query: string) => tokens(query)["layout-grid.column-width"];

		expect(width(":where(.layout-grid.-column-width-sm)")).toBe("10rem");
		expect(width(":where(.layout-grid)")).toBe("16rem");
		expect(width(":where(.layout-grid.-column-width-lg)")).toBe("22rem");
	});

	it("gives the empty gap a unit, since calc() refuses a zero without one", () => {
		const { tokens } = setup();

		expect(tokens(":where(.layout-grid.-gap-none)")["layout-grid.gap"]).toBe("0px");
	});

	it("layout/long-content lets every item and picture shrink, and an item's own class win", () => {
		const { declared } = setup();

		expect(declared(ITEMS)).toEqual({
			minWidth: "0",
			maxWidth: "100%",
			overflowWrap: "anywhere",
		});
		expect(declared(":where(.layout-grid img)")).toEqual({ maxWidth: "100%", height: "auto" });
	});

	it("layout/source-order moves nothing", () => {
		const { selectors } = setup();
		const declarations = JSON.stringify(selectors.map((rule) => rule.declarations));

		expect(declarations).not.toMatch(/"order"|-reverse|dense|grid(Row|Column|Area)/);
	});

	it("layout/print keeps an item whole, but not a column that can be longer than a page", () => {
		const { printed } = setup();

		expect(printed(ITEMS)).toEqual({ breakInside: "avoid" });
		for (const side of ["start", "end"]) {
			expect(printed(`.layout-grid.-columns-aside-${side} > *`)).toEqual({ breakInside: "auto" });
		}
	});

	it("sets no color", () => {
		const { selectors } = setup();
		const kebab = (name: string) =>
			name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
		const properties = selectors.flatMap((rule) => Object.keys(rule.declarations).map(kebab));

		expect(properties.length).toBeGreaterThan(0);
		expect(properties.filter((name) => COLORS.test(name))).toEqual([]);
	});
});
