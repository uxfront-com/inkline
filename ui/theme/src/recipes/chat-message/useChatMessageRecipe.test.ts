import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDarkModifier, useDesignTokensPreset } from "@styleframe/theme";

import { expectKeyframesRegistered } from "../../__tests__/expectKeyframesRegistered";
import { useChatMessageRecipe } from "./index";

function createInstance() {
	const s = styleframe();
	// The parts inside it are styled with the design tokens.
	useDesignTokensPreset(s);
	for (const name of ["display", "flexDirection", "alignItems", "justifyContent", "gap", "width"]) {
		s.utility(name, ({ value }) => ({ [name]: value }));
	}
	useDarkModifier(s);
	return s;
}

describe("useChatMessageRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const s = createInstance();
		const recipe = useChatMessageRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("chat-message");
	});

	it("should have correct base styles", () => {
		const s = createInstance();
		const recipe = useChatMessageRecipe(s);

		expect(recipe.base).toEqual({
			display: "flex",
			flexDirection: "row",
			alignItems: "flex-start",
			gap: "@0.75",
			width: "100%",
		});
	});

	describe("variants", () => {
		it("should have all color variants", () => {
			const s = createInstance();
			const recipe = useChatMessageRecipe(s);

			expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		});

		it("should have all style variants", () => {
			const s = createInstance();
			const recipe = useChatMessageRecipe(s);

			expect(Object.keys(recipe.variants!.variant)).toEqual([
				"solid",
				"outline",
				"soft",
				"subtle",
				"ghost",
			]);
		});

		it("should have size variants with correct gap", () => {
			const s = createInstance();
			const recipe = useChatMessageRecipe(s);

			expect(recipe.variants!.size).toEqual({
				sm: { gap: "@0.5" },
				md: { gap: "@0.75" },
				lg: { gap: "@1" },
			});
		});

		it("should have side variants with logical alignment", () => {
			const s = createInstance();
			const recipe = useChatMessageRecipe(s);

			expect(recipe.variants!.side).toEqual({
				start: { justifyContent: "flex-start" },
				end: {
					justifyContent: "flex-start",
					flexDirection: "row-reverse",
				},
			});
		});
	});

	it("should have correct default variants", () => {
		const s = createInstance();
		const recipe = useChatMessageRecipe(s);

		expect(recipe.defaultVariants).toEqual({
			color: "neutral",
			size: "md",
			variant: "subtle",
			side: "start",
		});
	});

	describe("config overrides", () => {
		it("should allow overriding base styles", () => {
			const s = createInstance();
			const recipe = useChatMessageRecipe(s, {
				base: { display: "inline-flex" },
			});

			expect(recipe.base!.display).toBe("inline-flex");
			expect(recipe.base!.flexDirection).toBe("row");
		});
	});

	describe("filter", () => {
		it("should filter color variants", () => {
			const s = createInstance();
			const recipe = useChatMessageRecipe(s, {
				filter: { color: ["neutral"] },
			});

			expect(Object.keys(recipe.variants!.color)).toEqual(["neutral"]);
		});

		it("should filter side axis", () => {
			const s = createInstance();
			const recipe = useChatMessageRecipe(s, {
				filter: { side: ["end"] },
			});

			expect(Object.keys(recipe.variants!.side)).toEqual(["end"]);
		});

		it("should adjust default variants when filtered out", () => {
			const s = createInstance();
			const recipe = useChatMessageRecipe(s, {
				filter: { side: ["end"] },
			});

			expect(recipe.defaultVariants?.side).toBeUndefined();
			expect(recipe.defaultVariants?.color).toBe("neutral");
		});
	});

	describe("the parts inside it", () => {
		function setup() {
			const s = createInstance();
			useChatMessageRecipe(s);
			const selectors = s.root.children.filter(
				(child): child is Selector => child.type === "selector",
			);
			return { s, selectors };
		}

		it("should set every token at zero specificity, so one class of yours wins", () => {
			const setting = setup().selectors.filter((rule) => rule.variables.length > 0);

			// The defaults twice, two sizes, twelve bubbles in both themes and `ghost`.
			expect(setting).toHaveLength(29);
			expect(setting.filter(({ query }) => !/^:where\(.*\)$/.test(query))).toEqual([]);
		});

		it("should take away the padding of ghost at every size", () => {
			const queries = setup().selectors.map(({ query }) => query);
			const ghost = queries.indexOf(":where(.chat-message.-variant-ghost)");

			expect(ghost).toBeGreaterThan(queries.indexOf(":where(.chat-message.-size-sm)"));
			expect(ghost).toBeGreaterThan(queries.indexOf(":where(.chat-message.-size-lg)"));
		});

		it("should register the waiting sign's keyframes", () => {
			expectKeyframesRegistered(setup().s, "chat-message-pulse");
		});
	});
});
