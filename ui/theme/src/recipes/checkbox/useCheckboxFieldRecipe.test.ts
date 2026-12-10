import { styleframe } from "@styleframe/core";
import { useAriaInvalidModifier, useAriaReadonlyModifier } from "@styleframe/theme";
import {
	useCheckedModifier,
	useDisabledModifier,
	useIndeterminateModifier,
} from "@styleframe/theme";
import {
	useContrastMoreModifier,
	useDarkModifier,
	useForcedColorsModifier,
} from "@styleframe/theme";
import { useFocusVisibleModifier } from "@styleframe/theme";
import { useDesignTokensPreset } from "@styleframe/theme";
import { useModifiersPreset } from "@styleframe/theme";
import { useUtilitiesPreset } from "@styleframe/theme";
import { describe, expect, it } from "vitest";

import { useCheckboxFieldRecipe } from "./useCheckboxFieldRecipe";

function createInstance() {
	const s = styleframe();
	for (const name of [
		"appearance",
		"WebkitAppearance",
		"boxSizing",
		"display",
		"flexShrink",
		"borderWidth",
		"borderStyle",
		"borderColor",
		"borderRadius",
		"backgroundColor",
		"cursor",
		"transitionProperty",
		"transitionDuration",
		"transitionTimingFunction",
		"width",
		"height",
		"opacity",
		"outlineWidth",
		"outlineStyle",
		"outlineColor",
		"outlineOffset",
		"position",
		"marginBlock",
		"backgroundClip",
		"boxShadow",
	]) {
		s.utility(name, ({ value }) => ({ [name]: value }));
	}
	// Tokens referenced inside composite values (calc, box-shadow) resolve
	// when the recipe registers its utilities.
	for (const name of [
		"color.error",
		"color.white",
		"border-width.thin",
		"font-size.xs",
		"font-size.sm",
		"font-size.md",
		"font-size.lg",
		"line-height.normal",
	]) {
		s.variable(name, "0");
	}
	useDarkModifier(s);
	useCheckedModifier(s);
	useIndeterminateModifier(s);
	useDisabledModifier(s);
	useFocusVisibleModifier(s);
	useAriaReadonlyModifier(s);
	useAriaInvalidModifier(s);
	useForcedColorsModifier(s);
	useContrastMoreModifier(s);
	return s;
}

type Declarations = Record<string, unknown>;

// A declaration's value as the recipe writes it: a token reference as `@name`, inside a `calc()` too.
function written(value: unknown): string {
	const node = value as { type?: string; name?: string; value?: Array<unknown> };
	if (node?.type === "reference") {
		return `@${node.name}`;
	}
	if (node?.type === "css") {
		return (node.value ?? []).map(written).join("");
	}
	return String(value);
}

// The declarations of a rule the recipe's `setup` callback adds, by its selector, as it writes them.
function rule(s: ReturnType<typeof createInstance>, query: string) {
	const found = s.root.children.find(
		(child) => child.type === "selector" && child.query === query,
	) as { declarations: Declarations; children: Array<Declarations> } | undefined;
	if (!found) {
		throw new Error(`No rule for ${query}`);
	}
	return {
		declarations: Object.fromEntries(
			Object.entries(found.declarations).map(([key, value]) => [key, written(value)]),
		),
		children: found.children,
	};
}

// The declarations a rule adds inside `@media (forced-colors: active)`.
function forced(found: { children: Array<Declarations> }) {
	return found.children.find(
		(child) => child.identifier === "media" && child.rule === "(forced-colors: active)",
	)?.declarations;
}

const indicator = '.checkbox [data-slot="indicator"]';
const showCheck =
	'.checkbox:has(.checkbox-field:checked:not(:indeterminate)) [data-slot="indicator"] > [data-mark="check"]';
const showDash =
	'.checkbox:has(.checkbox-field:indeterminate) [data-slot="indicator"] > [data-mark="dash"]';

describe("useCheckboxFieldRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const s = createInstance();
		const recipe = useCheckboxFieldRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("checkbox-field");
	});

	it("should build against the design-tokens, utilities, and modifiers presets", () => {
		const s = styleframe();
		useDesignTokensPreset(s);
		useUtilitiesPreset(s);
		useModifiersPreset(s);

		// Reproduces the real init environment: every declared property must
		// resolve to a registered utility (e.g. -webkit-appearance).
		expect(() => useCheckboxFieldRecipe(s)).not.toThrow();
	});

	it("should have correct base styles", () => {
		const s = createInstance();
		const recipe = useCheckboxFieldRecipe(s);

		expect(recipe.base).toMatchObject({
			appearance: "none",
			boxSizing: "border-box",
			display: "inline-block",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			cursor: "pointer",
		});
	});

	it("should fill the box with primary when checked or indeterminate, and paint nothing on it", () => {
		const s = createInstance();
		const recipe = useCheckboxFieldRecipe(s);

		for (const state of ["&:checked", "&:indeterminate"]) {
			expect(recipe.base?.[state]).toEqual({
				backgroundColor: "@color.primary",
				borderColor: "@color.primary",
			});
		}
		expect(JSON.stringify(recipe)).not.toContain("backgroundImage");
	});

	it("should draw the indicator's marks in white, over the box and inside its border, without taking a press", () => {
		const s = createInstance();
		useCheckboxFieldRecipe(s);

		expect(rule(s, indicator).declarations).toEqual({
			position: "absolute",
			boxSizing: "border-box",
			padding: "@border-width.thin",
			pointerEvents: "none",
			color: "@color.white",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2",
			strokeLinecap: "round",
			strokeLinejoin: "round",
		});
	});

	it("should style focus-visible and disabled states", () => {
		const s = createInstance();
		const recipe = useCheckboxFieldRecipe(s);

		expect(recipe.base?.["&:focus-visible"]).toMatchObject({
			outlineColor: "@color.focus",
		});
		expect(recipe.base?.["&:disabled"]).toEqual({
			opacity: "0.5",
			cursor: "not-allowed",
		});
	});

	describe("variants", () => {
		it("should have all color variants", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		});

		it("should have size variants with correct styles", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			expect(Object.keys(recipe.variants!.size)).toEqual(["xs", "sm", "md", "lg", "xl"]);
			expect(recipe.variants!.size.md).toEqual({
				width: "1rem",
				height: "1rem",
				marginBlock: "calc((@font-size.sm * @line-height.normal - 1rem) / 2)",
				borderRadius: "@border-radius.sm",
			});
		});

		it("emits xs and xl boxes in rem, centred on the first line of the matching label size", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			expect(recipe.variants!.size.xs).toEqual({
				width: "0.75rem",
				height: "0.75rem",
				marginBlock: "calc((@font-size.xs * @line-height.normal - 0.75rem) / 2)",
				borderRadius: "@border-radius.sm",
			});
			expect(recipe.variants!.size.xl).toEqual({
				width: "1.5rem",
				height: "1.5rem",
				marginBlock: "calc((@font-size.lg * @line-height.normal - 1.5rem) / 2)",
				borderRadius: "@border-radius.md",
			});
		});
	});

	it("should have correct default variants", () => {
		const s = createInstance();
		const recipe = useCheckboxFieldRecipe(s);

		expect(recipe.defaultVariants).toEqual({
			color: "neutral",
			size: "md",
		});
	});

	describe("compound variants", () => {
		it("should have 3 color compound variants and a hook class per size", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			expect(recipe.compoundVariants).toHaveLength(8);
			expect(
				recipe
					.compoundVariants!.filter((cv) => cv.className)
					.map((cv) => [cv.match.size, cv.className]),
			).toEqual([
				["xs", "-size-xs"],
				["sm", "-size-sm"],
				["md", "-size-md"],
				["lg", "-size-lg"],
				["xl", "-size-xl"],
			]);
		});

		it("should set the neutral unchecked surface and re-assert the checked fill in dark mode", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			const cv = recipe.compoundVariants!.find((v) => v.match.color === "neutral");
			expect(cv?.css).toMatchObject({
				backgroundColor: "@color.white",
				borderColor: "@color.gray-450",
				"&:dark": {
					backgroundColor: "@color.gray-900",
					borderColor: "@color.gray-500",
				},
				"&:dark:checked": {
					backgroundColor: "@color.primary",
					borderColor: "@color.primary",
				},
				"&:dark:indeterminate": {
					backgroundColor: "@color.primary",
					borderColor: "@color.primary",
				},
			});
		});

		it("should keep fixed light/dark surfaces free of dark overrides", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			const light = recipe.compoundVariants!.find((v) => v.match.color === "light");
			expect(light?.css).toEqual({
				backgroundColor: "@color.white",
				borderColor: "@color.gray-450",
				"&:contrast-more": {
					borderColor: "@color.gray-900",
				},
			});
		});
	});

	describe("config overrides", () => {
		it("should allow overriding base styles", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s, {
				base: { display: "block" },
			});

			expect(recipe.base?.display).toBe("block");
		});
	});

	describe("filter", () => {
		it("should filter color variants and prune compound variants", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s, {
				filter: { color: ["neutral"] },
			});

			expect(Object.keys(recipe.variants!.color)).toEqual(["neutral"]);
			// The neutral surface, and the five size hook classes.
			expect(recipe.compoundVariants).toHaveLength(6);
		});

		it("should adjust default variants when filtered out", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s, {
				filter: { color: ["light"] },
			});

			expect(recipe.defaultVariants?.color).toBeUndefined();
		});
	});

	describe("Open Components rules", () => {
		type Block = Record<string, unknown>;

		function allKeys(block: Block, prefix = ""): Array<string> {
			return Object.entries(block).flatMap(([key, value]) =>
				typeof value === "object" && value !== null
					? [prefix + key, ...allKeys(value as Block, prefix + key)]
					: [],
			);
		}

		function recipeKeys() {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);
			return [
				...allKeys(recipe.base as Block),
				...Object.values(recipe.variants!).flatMap((axis) =>
					Object.values(axis).flatMap((value) => allKeys(value as Block)),
				),
				// The size hook classes have no styles.
				...recipe.compoundVariants!.flatMap((cv) => (cv.css ? allKeys(cv.css as Block) : [])),
			];
		}

		it("checkbox/focus-visible draws a 2px @color.focus outline outside the box on :focus-visible", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			expect(recipe.base?.["&:focus-visible"]).toEqual({
				outlineWidth: "2px",
				outlineStyle: "solid",
				outlineColor: "@color.focus",
				outlineOffset: "2px",
			});
		});

		it("checkbox/distinct-marks shows the check when checked and the dash when indeterminate, one at a time", () => {
			const s = createInstance();
			useCheckboxFieldRecipe(s);

			expect(rule(s, `${indicator} > [data-mark]`).declarations).toEqual({ display: "none" });
			// The dash wins over the check, as on a native checkbox.
			expect(rule(s, `${showCheck}, ${showDash}`).declarations).toEqual({ display: "inline" });
		});

		it("checkbox/stable-size gives the indicator the box's size and offset at every size", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			for (const [size, box] of Object.entries(recipe.variants!.size) as Array<[string, Block]>) {
				const { width, height, marginBlock } = box;
				expect(
					rule(s, `.checkbox:has(.checkbox-field.-size-${size}) [data-slot="indicator"]`)
						.declarations,
					size,
				).toEqual({ width, height, marginBlock });
			}
		});

		it("checkbox/resizable sizes the box in rem", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			for (const size of Object.values(recipe.variants!.size) as Array<Block>) {
				expect(size.width).toMatch(/rem$/);
				expect(size.height).toBe(size.width);
				expect(size.marginBlock).toContain("@line-height.normal");
			}
		});

		it("checkbox/stable-size changes no size in any state", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);
			const states = Object.entries(recipe.base!).filter(
				([key, value]) => key.startsWith("&:") && typeof value === "object",
			);

			expect(states.length).toBeGreaterThan(0);
			for (const [, block] of states) {
				for (const property of [
					"width",
					"height",
					"borderWidth",
					"padding",
					"margin",
					"marginBlock",
				]) {
					expect(block).not.toHaveProperty(property);
				}
			}
			expect(recipe.base?.["&:aria-invalid"]).toMatchObject({
				boxShadow: "inset 0 0 0 1px @color.error",
			});
		});

		it("checkbox/state-selectors styles read-only and invalid from aria attributes, never from :read-only or :invalid", () => {
			const keys = recipeKeys();

			expect(keys).toEqual(
				expect.arrayContaining([
					"&:checked",
					"&:indeterminate",
					"&:disabled",
					"&:aria-readonly",
					"&:aria-invalid",
				]),
			);
			for (const key of keys) {
				expect(key).not.toMatch(/:(invalid|read-only|readonly)(:|$)/);
			}
		});

		it("checkbox/hover-capable applies no hover style outside @media (hover: hover)", () => {
			for (const key of recipeKeys()) {
				if (key.includes(":hover")) {
					expect(key).toContain("hover-capable");
				}
			}
		});

		it("checkbox/invalid-state draws an error border from aria-invalid, re-asserted in dark mode", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			expect(recipe.base?.["&:aria-invalid"]).toEqual({
				borderColor: "@color.error",
				boxShadow: "inset 0 0 0 1px @color.error",
			});
			expect(recipe.base?.["&:aria-invalid:checked"]).toEqual({
				borderColor: "@color.error",
			});
			expect(recipe.base?.["&:aria-invalid:indeterminate"]).toEqual({
				borderColor: "@color.error",
			});
			const neutral = recipe.compoundVariants!.find((v) => v.match.color === "neutral")
				?.css as Block;
			expect(neutral["&:dark:aria-invalid"]).toEqual({
				borderColor: "@color.error",
			});
		});

		it("checkbox/read-only gives aria-readonly a dashed border and a default cursor", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			expect(recipe.base?.["&:aria-readonly"]).toEqual({
				borderStyle: "@border-style.dashed",
				backgroundClip: "padding-box",
				cursor: "default",
			});
		});

		it("checkbox/forced-colors marks checked, indeterminate, focus and disabled with system colours", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);
			const base = recipe.base as Record<string, Block>;

			const gray = { backgroundColor: "GrayText", borderColor: "GrayText" };

			expect(base["&:forced-colors:checked"]).toEqual({
				backgroundColor: "Highlight",
				borderColor: "Highlight",
			});
			expect(base["&:forced-colors:indeterminate"]).toEqual({
				backgroundColor: "Highlight",
				borderColor: "Highlight",
			});
			// The marks take the text color that goes on `Highlight`, and `Canvas` on a disabled
			// box's `GrayText`.
			expect(forced(rule(s, indicator))).toEqual({ color: "HighlightText" });
			expect(
				forced(rule(s, '.checkbox:has(.checkbox-field:disabled) [data-slot="indicator"]')),
			).toEqual({ color: "Canvas" });
			expect(base["&:forced-colors:focus-visible"]).toEqual({
				outlineColor: "Highlight",
			});
			expect(base["&:forced-colors:disabled"]).toEqual({
				opacity: "1",
				borderColor: "GrayText",
			});
			expect(base["&:forced-colors:disabled:checked"]).toEqual(gray);
			expect(base["&:forced-colors:disabled:indeterminate"]).toEqual(gray);

			// The neutral dark surface out-specifies the base rules, so each one is
			// re-asserted under `&:dark`.
			const neutral = recipe.compoundVariants!.find((v) => v.match.color === "neutral")
				?.css as Record<string, Block>;
			const highlight = {
				backgroundColor: "Highlight",
				borderColor: "Highlight",
			};
			expect(neutral["&:dark:forced-colors:checked"]).toEqual(highlight);
			expect(neutral["&:dark:forced-colors:indeterminate"]).toEqual(highlight);
			expect(neutral["&:dark:forced-colors:disabled"]).toEqual({
				borderColor: "GrayText",
			});
			expect(neutral["&:dark:forced-colors:disabled:checked"]).toEqual(gray);
			expect(neutral["&:dark:forced-colors:disabled:indeterminate"]).toEqual(gray);
		});

		it("checkbox/more-contrast draws the border at full strength for every color", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);
			const css = (color: string) =>
				recipe.compoundVariants!.find((v) => v.match.color === color)?.css as Record<string, Block>;

			expect(css("light")["&:contrast-more"]).toEqual({
				borderColor: "@color.gray-900",
			});
			expect(css("dark")["&:contrast-more"]).toEqual({
				borderColor: "@color.white",
			});
			expect(css("neutral")["&:contrast-more"]).toEqual({
				borderColor: "@color.text",
			});
			expect(css("neutral")["&:dark:contrast-more"]).toEqual({
				borderColor: "@color.text",
			});
		});

		it("checkbox/mirrors-in-rtl uses only block-axis spacing on the box and its indicator", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			// The indicator sets no inset, so it sits where the box starts, in either direction.
			for (const property of ["top", "right", "bottom", "left", "inset", "insetInlineStart"]) {
				expect(rule(s, indicator).declarations).not.toHaveProperty(property);
			}
			for (const size of Object.values(recipe.variants!.size) as Array<Block>) {
				for (const property of [
					"marginLeft",
					"marginRight",
					"paddingLeft",
					"paddingRight",
					"left",
					"right",
				]) {
					expect(size).not.toHaveProperty(property);
				}
			}
		});

		it("checkbox/target-size keeps the box above the checkbox hit area", () => {
			const s = createInstance();
			const recipe = useCheckboxFieldRecipe(s);

			expect(recipe.base?.position).toBe("relative");
		});
	});
});
