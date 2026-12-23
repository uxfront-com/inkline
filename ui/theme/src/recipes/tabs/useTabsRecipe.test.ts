import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useTabsRecipe } from "./useTabsRecipe";

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	return s;
}

describe("useTabsRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const s = createInstance();
		const recipe = useTabsRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("tabs");
	});

	it("should have correct base styles", () => {
		const s = createInstance();
		const recipe = useTabsRecipe(s);

		expect(recipe.base).toEqual({
			display: "flex",
		});
	});

	describe("variants", () => {
		it("should flip flex direction per orientation", () => {
			const s = createInstance();
			const recipe = useTabsRecipe(s);

			expect(recipe.variants!.orientation).toEqual({
				horizontal: { flexDirection: "column" },
				vertical: { flexDirection: "row" },
			});
		});

		it("should have size variants controlling the gap", () => {
			const s = createInstance();
			const recipe = useTabsRecipe(s);

			expect(Object.keys(recipe.variants!.size)).toEqual(["sm", "md", "lg"]);
			expect(recipe.variants!.size.md).toEqual({ gap: "@0.75" });
		});
	});

	it("should have correct default variants", () => {
		const s = createInstance();
		const recipe = useTabsRecipe(s);

		expect(recipe.defaultVariants).toEqual({
			color: "neutral",
			variant: "line",
			orientation: "horizontal",
			size: "md",
		});
	});

	it("should have the color and variant axes of the list and the trigger", () => {
		const recipe = useTabsRecipe(createInstance());

		expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		expect(Object.keys(recipe.variants!.variant)).toEqual(["line", "pill", "soft"]);
	});

	describe("parts", () => {
		const s = createInstance();
		useTabsRecipe(s);
		const css = consumeCSS(s.root, s.options);

		/** The first rule whose selector is `selector`, up to its closing brace. */
		function rule(selector: string): string {
			const start = css.indexOf(`\n${selector} {`);
			expect(start, selector).toBeGreaterThan(-1);
			return css.slice(start, css.indexOf("\n}", start));
		}

		it("tabs/before-script: hides a closed panel until the address points into it", () => {
			expect(
				rule(
					'.tabs > [data-slot="panels"] > [data-slot="item"][data-state="closed"]:not([hidden]):not(:has(:target))',
				),
			).toContain("display: none");
			expect(css).toMatch(
				/:not\(\[hidden="until-found"\]\):not\(:has\(:target\)\) \{\s*@supports \(content-visibility: hidden\) \{\s*display: block;\s*content-visibility: hidden;/,
			);
		});

		it("tabs/fits-screen: wraps the list and never keeps a label on one line", () => {
			expect(rule('.tabs > [data-slot="list"]')).toContain("flex-wrap: wrap");
			expect(rule('.tabs > [data-slot="list"] > [data-slot="tab"]')).toContain(
				"overflow-wrap: anywhere",
			);
		});

		it("sets every token at zero specificity, so one class of yours wins", () => {
			const setters = [...css.matchAll(/\n([^\n]+) \{\n\t--tabs--/g)].map(([, name]) => name!);
			expect(setters.length).toBeGreaterThan(0);
			expect(setters.filter((name) => name !== ":root" && !name.startsWith(":where("))).toEqual([]);
		});

		it("tabs/follows-direction: names no physical side", () => {
			expect(css.match(/\n[^\n]*\.tabs[^{]*\{[^}]*(?:left|right)/g)).toBeNull();
		});
	});

	describe("filter", () => {
		it("should filter the orientation axis and drop its default", () => {
			const s = createInstance();
			const recipe = useTabsRecipe(s, {
				filter: { orientation: ["horizontal"] },
			});

			expect(Object.keys(recipe.variants!.orientation)).toEqual(["horizontal"]);
			expect(recipe.defaultVariants?.orientation).toBe("horizontal");
			expect(recipe.defaultVariants?.size).toBe("md");
		});
	});
});
