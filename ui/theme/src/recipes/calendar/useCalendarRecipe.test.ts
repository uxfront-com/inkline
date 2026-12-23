import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useCalendarRecipe } from "./index";

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	return s;
}

describe("useCalendarRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const s = createInstance();
		const recipe = useCalendarRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("calendar");
	});

	it("should be a flex-column surface with a dark-mode treatment", () => {
		const s = createInstance();
		const recipe = useCalendarRecipe(s);

		expect(recipe.base).toMatchObject({
			display: "inline-flex",
			flexDirection: "column",
			borderRadius: "@border-radius.lg",
			borderColor: "@color.gray-200",
		});
		expect(recipe.base?.["&:dark"]).toEqual({
			background: "@color.gray-900",
			borderColor: "@color.gray-800",
		});
	});

	describe("variants", () => {
		it("should expose the size axis", () => {
			const s = createInstance();
			const recipe = useCalendarRecipe(s);

			expect(Object.keys(recipe.variants!.size)).toEqual(["sm", "md", "lg"]);
			expect(recipe.variants!.size.md).toEqual({
				gap: "@0.5",
				padding: "@0.75",
			});
		});
	});

	it("should bridge each variant to a marker class for the parts it styles", () => {
		const s = createInstance();
		const recipe = useCalendarRecipe(s);

		for (const variant of ["solid", "outline", "soft", "subtle"]) {
			const cv = recipe.compoundVariants!.find((v) => v.match.variant === variant);
			expect(cv?.className).toBe(`-variant-${variant}`);
			expect(cv?.css).toBeUndefined();
		}
	});

	it("should do no arithmetic with a border width, since `thin` is a keyword and voids the whole value", () => {
		const s = createInstance();
		useCalendarRecipe(s);

		expect(consumeCSS(s.root, s.options)).not.toMatch(/calc\([^;]*--border-width/);
	});

	it("should keep a select's arrow, and give it the calendar's own background in each theme", () => {
		const s = createInstance();
		useCalendarRecipe(s);
		const css = consumeCSS(s.root, s.options);
		const select = '.calendar > [data-slot="header"] > select {';
		const dark = `\n:is(.dark-theme, [data-theme="dark"]) ${select}`;

		// Styleframe's reset takes the arrow away.
		expect(css.split(`\n${select}`)[1]?.split("}")[0]).toContain("appearance: auto;");
		expect(css.split(dark)[1]?.split("}")[0]).toContain("background: var(--color--gray-900);");
	});

	it("should keep the presets' border between them and the days, right to left too", () => {
		const s = createInstance();
		useCalendarRecipe(s);
		const presets = consumeCSS(s.root, s.options).split("\n.calendar-presets {")[1]?.split("}")[0];

		expect(presets).toContain("border-inline-end:");
		expect(presets).toContain("padding-inline-end:");
		expect(presets).not.toMatch(/-(left|right):/);
	});

	it("should set every token at zero specificity, so one class wins", () => {
		const s = createInstance();
		useCalendarRecipe(s);
		const css = consumeCSS(s.root, s.options);
		const rules = [...css.matchAll(/\n([^\n{}]+) \{([^{}]*)/g)].filter(([, , body]) =>
			/^\s*--calendar--/m.test(body ?? ""),
		);

		expect(rules.length).toBeGreaterThan(8);
		for (const [, selector] of rules) {
			expect(selector).toMatch(/^:(root|where\(.+\))$/);
		}
	});

	it("should keep a picked day, a range and the focus ring in forced colors", () => {
		const s = createInstance();
		useCalendarRecipe(s);
		const css = consumeCSS(s.root, s.options);
		const forced = (start: string) =>
			[...css.matchAll(/\n([^\n{}]+) \{\s*@media \(forced-colors: active\) \{([^}]*)\}/g)]
				.filter(([, selector]) => selector?.includes(start))
				.map(([, , body]) => body)
				.join();

		expect(forced('[aria-selected="true"]')).toContain("background: Highlight");
		expect(forced('[data-range="middle"] >')).toContain("border-color: Highlight");
		expect(forced(":focus-visible")).toContain("outline-color: CanvasText");
	});

	it("should bridge each size to a marker class for the cell-size cascade", () => {
		const s = createInstance();
		const recipe = useCalendarRecipe(s);

		expect(recipe.compoundVariants).toHaveLength(7);
		for (const size of ["sm", "md", "lg"]) {
			const cv = recipe.compoundVariants!.find((v) => v.match.size === size);
			expect(cv?.className).toBe(`-size-${size}`);
			expect(cv?.css).toBeUndefined();
		}
	});

	it("should default to the md size", () => {
		const s = createInstance();
		const recipe = useCalendarRecipe(s);

		expect(recipe.defaultVariants).toEqual({ size: "md", variant: "solid" });
	});

	describe("config overrides", () => {
		it("should allow overriding base styles", () => {
			const s = createInstance();
			const recipe = useCalendarRecipe(s, {
				base: { borderRadius: "@border-radius.xl" },
			});

			expect(recipe.base!.borderRadius).toBe("@border-radius.xl");
			expect(recipe.base!.display).toBe("inline-flex");
		});
	});

	describe("filter", () => {
		it("should filter the size axis", () => {
			const s = createInstance();
			const recipe = useCalendarRecipe(s, {
				filter: { size: ["sm", "md"] },
			});

			expect(Object.keys(recipe.variants!.size)).toEqual(["sm", "md"]);
		});
	});
});
