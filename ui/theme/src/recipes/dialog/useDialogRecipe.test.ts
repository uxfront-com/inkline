import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDarkModifier, useDesignTokensPreset, useForcedColorsModifier } from "@styleframe/theme";

import { useDialogRecipe } from "./index";

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	for (const name of [
		"flexDirection",
		"alignItems",
		"borderWidth",
		"borderStyle",
		"borderColor",
		"borderRadius",
		"overflow",
		"width",
		"height",
		"maxWidth",
		"fontSize",
		"lineHeight",
		"boxShadow",
		"background",
		"color",
		"paddingTop",
		"paddingBottom",
		"paddingLeft",
		"paddingRight",
		"gap",
		"borderBottomWidth",
		"borderBottomStyle",
		"borderBottomColor",
		"borderTopWidth",
		"borderTopStyle",
		"borderTopColor",
		"flexShrink",
		"maxHeight",
		"overflowWrap",
	]) {
		s.utility(name, ({ value }) => ({ [name]: value }));
	}
	useDarkModifier(s);
	useForcedColorsModifier(s);
	return s;
}

type Styleframe = ReturnType<typeof styleframe>;

const selectors = (s: Styleframe) =>
	s.root.children.filter((child): child is Selector => child.type === "selector");
const atRules = (children: Selector["children"]) =>
	children.filter((child): child is AtRule => child.type === "at-rule");

/** Every rule for this selector, as one: the recipe can write to it more than once. */
function findSelector(s: Styleframe, query: string) {
	const rules = selectors(s).filter((rule) => rule.query === query);
	return {
		declarations: Object.fromEntries(rules.flatMap((rule) => Object.entries(rule.declarations))),
		children: atRules(rules.flatMap((rule) => rule.children)),
	};
}

describe("useDialogRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const s = createInstance();
		const recipe = useDialogRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("dialog");
	});

	it("should have correct base styles", () => {
		const s = createInstance();
		const recipe = useDialogRecipe(s);

		expect(recipe.base).toEqual({
			flexDirection: "column",
			maxHeight: "calc(100% - 2rem)",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			borderColor: "transparent",
			borderRadius: "@border-radius.md",
			overflow: "auto",
			overflowWrap: "anywhere",
			lineHeight: "@line-height.normal",
			boxShadow: "@box-shadow.sm",
			"&:forced-colors": {
				borderColor: "CanvasText",
			},
		});
	});

	describe("variants", () => {
		it("should have all color variants", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		});

		it("should have all style variants", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(Object.keys(recipe.variants!.variant)).toEqual(["solid", "soft", "subtle"]);
		});

		it("should have size variants with correct styles", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(recipe.variants!.size).toEqual({
				sm: {
					maxWidth: "min(24rem, 100% - 2rem)",
					borderRadius: "@border-radius.sm",
				},
				md: {
					maxWidth: "min(32rem, 100% - 2rem)",
					borderRadius: "@border-radius.md",
				},
				lg: {
					maxWidth: "min(48rem, 100% - 2rem)",
					borderRadius: "@border-radius.lg",
				},
			});
		});

		it("should have fullscreen variant with true and false keys", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(Object.keys(recipe.variants!.fullscreen)).toEqual(["true", "false"]);
		});

		it("should have correct fullscreen variant styles", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(recipe.variants!.fullscreen).toEqual({
				true: {
					width: "100%",
					height: "100%",
					maxWidth: "none",
					maxHeight: "none",
					borderRadius: "0",
				},
				false: {},
			});
		});
	});

	it("should have correct default variants", () => {
		const s = createInstance();
		const recipe = useDialogRecipe(s);

		expect(recipe.defaultVariants).toEqual({
			color: "neutral",
			variant: "solid",
			size: "md",
			fullscreen: "false",
		});
	});

	describe("compound variants", () => {
		it("should have 9 compound variants total", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			// 3 colors × 3 variants = 9
			expect(recipe.compoundVariants).toHaveLength(9);
		});

		it("should have correct light solid compound variant", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			const lightSolid = recipe.compoundVariants!.find(
				(cv) => cv.match.color === "light" && cv.match.variant === "solid",
			);

			expect(lightSolid).toEqual({
				match: { color: "light", variant: "solid" },
				css: {
					background: "@color.white",
					color: "@color.text",
					borderColor: "@color.gray-200",
					"&:dark": {
						background: "@color.white",
						color: "@color.text-inverted",
						borderColor: "@color.gray-200",
					},
				},
			});
		});

		it("should have correct dark solid compound variant", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			const darkSolid = recipe.compoundVariants!.find(
				(cv) => cv.match.color === "dark" && cv.match.variant === "solid",
			);

			expect(darkSolid).toEqual({
				match: { color: "dark", variant: "solid" },
				css: {
					background: "@color.gray-900",
					color: "@color.text-inverted",
					borderColor: "@color.gray-700",
					"&:dark": {
						background: "@color.gray-900",
						color: "@color.text",
						borderColor: "@color.gray-700",
					},
				},
			});
		});

		it("should have correct neutral solid compound variant with adaptive dark mode", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			const neutralSolid = recipe.compoundVariants!.find(
				(cv) => cv.match.color === "neutral" && cv.match.variant === "solid",
			);

			expect(neutralSolid).toEqual({
				match: { color: "neutral", variant: "solid" },
				css: {
					background: "@color.white",
					color: "@color.text",
					borderColor: "@color.gray-200",
					"&:dark": {
						background: "@color.gray-900",
						color: "@color.white",
						borderColor: "@color.gray-700",
					},
				},
			});
		});

		it("should have correct neutral subtle compound variant", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			const neutralSubtle = recipe.compoundVariants!.find(
				(cv) => cv.match.color === "neutral" && cv.match.variant === "subtle",
			);

			expect(neutralSubtle).toEqual({
				match: { color: "neutral", variant: "subtle" },
				css: {
					background: "@color.gray-50",
					color: "@color.gray-700",
					borderColor: "@color.gray-200",
					"&:dark": {
						background: "@color.gray-800",
						color: "@color.gray-300",
						borderColor: "@color.gray-700",
					},
				},
			});
		});
	});

	describe("config overrides", () => {
		it("should allow overriding base styles", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s, {
				base: { overflow: "hidden" },
			});

			expect(recipe.base!.overflow).toBe("hidden");
			expect(recipe.base!.flexDirection).toBe("column");
		});
	});

	describe("filter", () => {
		it("should filter color variants", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s, {
				filter: { color: ["neutral"] },
			});

			expect(Object.keys(recipe.variants!.color)).toEqual(["neutral"]);
		});

		it("should prune compound variants when filtering colors", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s, {
				filter: { color: ["neutral"] },
			});

			expect(recipe.compoundVariants!.every((cv) => cv.match.color === "neutral")).toBe(true);
			expect(recipe.compoundVariants).toHaveLength(3);
		});

		it("should filter variant axis", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s, {
				filter: { variant: ["solid", "soft"] },
			});

			expect(Object.keys(recipe.variants!.variant)).toEqual(["solid", "soft"]);
			expect(
				recipe.compoundVariants!.every(
					(cv) => cv.match.variant === "solid" || cv.match.variant === "soft",
				),
			).toBe(true);
		});

		it("should adjust default variants when filtered out", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s, {
				filter: { color: ["light"] },
			});

			expect(recipe.defaultVariants?.color).toBeUndefined();
			expect(recipe.defaultVariants?.variant).toBe("solid");
			expect(recipe.defaultVariants?.size).toBe("md");
		});
	});

	describe("Dialog rules", () => {
		it("dialog/fits-screen keeps the panel within the screen, less a margin", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(recipe.base!.maxHeight).toBe("calc(100% - 2rem)");
			for (const size of Object.values(recipe.variants!.size)) {
				expect(size.maxWidth).toMatch(/^min\(\d+rem, 100% - 2rem\)$/);
			}
		});

		it("dialog/resizable sizes the panel in rem and wraps a long title", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(recipe.variants!.size.sm.maxWidth).toBe("min(24rem, 100% - 2rem)");
			expect(recipe.variants!.size.md.maxWidth).toBe("min(32rem, 100% - 2rem)");
			expect(recipe.variants!.size.lg.maxWidth).toBe("min(48rem, 100% - 2rem)");
			expect(recipe.base!.overflowWrap).toBe("anywhere");
		});

		it("dialog/hidden-when-closed lays the panel out only while it's open", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(recipe.base).not.toHaveProperty("display");
			expect(findSelector(s, ".dialog").declarations).not.toHaveProperty("display");
			expect(findSelector(s, ".dialog[open]").declarations).toEqual({ display: "flex" });
		});

		it("dialog/actions-in-view scrolls only the body when the content doesn't fit", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(recipe.base).toMatchObject({
				flexDirection: "column",
				maxHeight: "calc(100% - 2rem)",
				// Only when even the header and the actions don't fit.
				overflow: "auto",
			});
			const part = (name: string) =>
				findSelector(s, `.dialog > [data-slot="${name}"]`).declarations;
			expect(part("body")).toMatchObject({ minHeight: "0", overflowY: "auto" });
			expect(part("header")).toMatchObject({ flexShrink: "0" });
			expect(part("actions")).toMatchObject({ flexShrink: "0", flexWrap: "wrap" });
		});

		it("dialog/backdrop dims the page behind it", () => {
			const s = createInstance();
			useDialogRecipe(s);

			expect(findSelector(s, ".dialog::backdrop").declarations).toEqual({
				background: "rgba(0, 0, 0, 0.75)",
			});
		});

		it("dialog/scroll-lock stops the page scrolling while it's open as a modal", () => {
			const s = createInstance();
			useDialogRecipe(s);

			expect(findSelector(s, ":root:has(.dialog:modal)").declarations).toEqual({
				overflow: "hidden",
				scrollbarGutter: "stable",
			});
		});

		it("dialog/mirrors-in-rtl names no left or right side", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			const rules = selectors(s);
			const keys = [recipe.base, ...rules.map((rule) => rule.declarations)].flatMap((css) =>
				Object.keys(css!),
			);
			expect(keys.filter((key) => /left|right/i.test(key))).toEqual([]);
		});

		it.each([".dialog[open]", ".dialog[open]::backdrop"])(
			"dialog/reduced-motion only animates %s as it opens, without a reduced-motion preference",
			(query) => {
				const s = createInstance();
				const recipe = useDialogRecipe(s);

				const { declarations, children } = findSelector(s, query);
				expect(children.map((child) => child.rule)).toEqual([
					"(prefers-reduced-motion: no-preference)",
				]);
				expect(children[0]!.declarations).toHaveProperty("transition");
				expect(atRules(children[0]!.children).map((child) => child.identifier)).toEqual([
					"starting-style",
				]);
				const still = JSON.stringify([recipe.base, recipe.variants, declarations]);
				expect(still).not.toMatch(/animation|transition/i);
			},
		);

		it("dialog/forced-colors keeps the panel's border in the system text color", () => {
			const s = createInstance();
			const recipe = useDialogRecipe(s);

			expect(recipe.base).toMatchObject({
				borderWidth: "@border-width.thin",
				borderStyle: "@border-style.solid",
				"&:forced-colors": { borderColor: "CanvasText" },
			});
			expect(recipe.variants!.fullscreen.true).not.toHaveProperty("borderWidth");
		});

		it("dialog/more-contrast draws the panel's border at full strength", () => {
			const s = createInstance();
			useDialogRecipe(s);

			expect(findSelector(s, ".dialog").children).toEqual([
				expect.objectContaining({
					identifier: "media",
					rule: "(prefers-contrast: more)",
					declarations: { borderColor: "currentColor !important" },
				}),
			]);
		});
	});
});
