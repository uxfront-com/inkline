import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";

import { useContainerRecipe } from "./index";

/** Every property that takes a color, but not `auto-fill` or another value that only looks like one. */
const COLORS = /(^|-)(color|background|fill|stroke)(-|$)|^(border|outline)|shadow$/;

function setup() {
	const s = styleframe();
	useDesignTokensPreset(s);
	const recipe = useContainerRecipe(s);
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
	};
}

describe("useContainerRecipe", () => {
	it("has a size, and lg is the default", () => {
		const { recipe } = setup();

		expect(recipe.name).toBe("layout-container");
		expect(recipe.variants).toEqual({ size: { prose: {}, md: {}, lg: {}, full: {} } });
		expect(recipe.defaultVariants).toEqual({ size: "lg" });
		expect(recipe.compoundVariants?.map(({ className }) => className)).toEqual([
			"-size-prose",
			"-size-md",
			"-size-lg",
			"-size-full",
		]);
	});

	it("keeps a token your project has already set", () => {
		const s = styleframe();
		useDesignTokensPreset(s);
		const names = ["layout-container.max-width", "layout-container.padding"];
		for (const name of names) {
			s.variable(name, "1px");
		}
		useContainerRecipe(s);

		const kept = s.root.variables.filter(({ name }) => names.includes(name));
		expect(kept.map(({ value }) => value)).toEqual(names.map(() => "1px"));
	});

	it("sets every token at zero specificity, so one class of yours wins", () => {
		const { selectors, tokens } = setup();
		const setting = selectors.filter((rule) => rule.variables.length > 0);

		expect(setting.map(({ query }) => query)).toEqual([
			":where(.layout-container)",
			":where(.layout-container.-size-prose)",
			":where(.layout-container.-size-md)",
			":where(.layout-container.-size-full)",
		]);
		// A Container in a Container sets its own, or it would take the outer one's.
		expect(Object.keys(tokens(":where(.layout-container)"))).toEqual([
			"layout-container.max-width",
			"layout-container.padding",
		]);
	});

	it("layout/relative-widths gives each size a width that follows the text or the room", () => {
		const { tokens } = setup();
		const width = (query: string) => tokens(query)["layout-container.max-width"];

		expect(width(":where(.layout-container)")).toBe("80rem");
		expect(width(":where(.layout-container.-size-prose)")).toBe("50ch");
		expect(width(":where(.layout-container.-size-md)")).toBe("48rem");
		expect(width(":where(.layout-container.-size-full)")).toBe("100%");
	});

	it("layout/reading-width keeps the space at its sides out of the content's width", () => {
		const { declared } = setup();

		// Without it, the space is added on top, in a project with no reset of its own.
		expect(declared(".layout-container").boxSizing).toBe("border-box");
	});

	it("layout/mirrors-in-rtl sets its sides by start and end", () => {
		const { declared } = setup();
		const properties = Object.keys(declared(".layout-container"));

		expect(properties).toEqual(expect.arrayContaining(["marginInline", "paddingInline"]));
		expect(properties.filter((name) => /left|right/i.test(name))).toEqual([]);
	});

	it("shrinks a picture at zero specificity, so one with a size of its own keeps it", () => {
		const { declared } = setup();

		expect(declared(":where(.layout-container img)")).toEqual({ maxWidth: "100%", height: "auto" });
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
