import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDarkModifier, useDesignTokensPreset } from "@styleframe/theme";

import { useDrawerRecipe } from "./index";

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	for (const name of [
		"position",
		"zIndex",
		"display",
		"flexDirection",
		"overflow",
		"boxShadow",
		"lineHeight",
		"borderStyle",
		"borderColor",
		"borderWidth",
		"top",
		"right",
		"bottom",
		"left",
		"width",
		"height",
		"maxWidth",
		"maxHeight",
		"borderLeftWidth",
		"borderRightWidth",
		"borderTopWidth",
		"borderBottomWidth",
		"background",
		"color",
		"insetInlineStart",
		"insetInlineEnd",
		"borderInlineStartWidth",
		"borderInlineEndWidth",
	]) {
		s.utility(name, ({ value }) => ({ [name]: value }));
	}
	useDarkModifier(s);
	return s;
}

function findSelector(s: ReturnType<typeof styleframe>, query: string) {
	return s.root.children.find(
		(child) => child.type === "selector" && (child as { query: string }).query === query,
	);
}

describe("useDrawerRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const s = createInstance();
		const recipe = useDrawerRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("drawer");
	});

	it("should have correct base styles (fixed, elevated, borderless)", () => {
		const s = createInstance();
		const recipe = useDrawerRecipe(s);

		expect(recipe.base).toEqual({
			position: "fixed",
			zIndex: "1000",
			display: "flex",
			flexDirection: "column",
			overflow: "hidden",
			boxShadow: "@box-shadow.lg",
			lineHeight: "@line-height.normal",
			borderStyle: "@border-style.solid",
			borderColor: "transparent",
			borderWidth: "0",
		});
	});

	describe("variants", () => {
		it("should have all color variants", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s);

			expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		});

		it("should have all style variants", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s);

			expect(Object.keys(recipe.variants!.variant)).toEqual(["solid", "soft", "subtle"]);
		});

		it("should expose sizes (dimension applied via side × size compounds)", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s);

			expect(recipe.variants!.size).toEqual({ sm: {}, md: {}, lg: {} });
		});

		it("should have all six sides", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s);

			expect(Object.keys(recipe.variants!.side)).toEqual([
				"left",
				"right",
				"top",
				"bottom",
				"start",
				"end",
			]);
		});

		it("should anchor the start and the end by their logical inset", () => {
			const s = createInstance();
			const { side } = useDrawerRecipe(s).variants!;

			expect(side.start).toEqual({
				top: "0",
				bottom: "0",
				insetInlineStart: "0",
				maxWidth: "100vw",
				borderInlineEndWidth: "@border-width.thin",
			});
			expect(side.end).toEqual({
				top: "0",
				bottom: "0",
				insetInlineEnd: "0",
				maxWidth: "100vw",
				borderInlineStartWidth: "@border-width.thin",
			});
		});

		it("should anchor the right side with a left border", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s);

			expect(recipe.variants!.side.right).toEqual({
				top: "0",
				bottom: "0",
				right: "0",
				maxWidth: "100vw",
				borderLeftWidth: "@border-width.thin",
			});
		});

		it("should anchor the top side with a bottom border", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s);

			expect(recipe.variants!.side.top).toEqual({
				top: "0",
				left: "0",
				right: "0",
				maxHeight: "100vh",
				borderBottomWidth: "@border-width.thin",
			});
		});
	});

	it("should default to neutral solid md on the right", () => {
		const s = createInstance();
		const recipe = useDrawerRecipe(s);

		expect(recipe.defaultVariants).toEqual({
			color: "neutral",
			variant: "solid",
			size: "md",
			side: "right",
		});
	});

	describe("compound variants", () => {
		it("should have 9 surface + 12 left/right/start/end width = 21 compounds", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s);

			expect(recipe.compoundVariants).toHaveLength(21);
		});

		it("should paint the neutral solid surface with adaptive dark mode", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s);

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

		it("should set width for horizontal sides and leave vertical sides content-sized", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s);

			const rightMd = recipe.compoundVariants!.find(
				(cv) => cv.match.side === "right" && cv.match.size === "md",
			);
			expect(rightMd).toEqual({
				match: { side: "right", size: "md" },
				css: { width: "20rem" },
			});

			// top/bottom drawers are sized by their content — no size compound
			// sets their height
			const verticalSizeCompound = recipe.compoundVariants!.find(
				(cv) => cv.match.side === "top" || cv.match.side === "bottom",
			);
			expect(verticalSizeCompound).toBeUndefined();
		});
	});

	describe("setup", () => {
		it("registers body-fill and section-pin selectors", () => {
			const s = createInstance();
			useDrawerRecipe(s);

			// body grows to fill the panel and scrolls on overflow
			expect(findSelector(s, ".drawer-body")).toBeDefined();
			// header/footer keep their natural height
			expect(findSelector(s, ".drawer-header")).toBeDefined();
			expect(findSelector(s, ".drawer-footer")).toBeDefined();
		});
	});

	describe("on a native dialog", () => {
		const rules = () => {
			const s = createInstance();
			useDrawerRecipe(s);
			return s.root.children.filter((child): child is Selector => child.type === "selector");
		};

		it("scopes everything but the class's own parts to a <dialog>", () => {
			const queries = rules().map((rule) => rule.query);
			const own = queries.filter((query) => !query.includes("dialog.drawer"));

			expect(own).toEqual([".drawer-body", ".drawer-header", ".drawer-footer"]);
			expect(queries.length).toBeGreaterThan(own.length);
		});

		it("drawer/edges mirrors with no :dir(), which a build can rewrite into languages", () => {
			expect(rules().filter((rule) => rule.query.includes(":dir("))).toEqual([]);
		});

		it("drawer/safe-areas pads each side by what a phone covers there", () => {
			const padding = (side: string) => {
				const own = rules().find((rule) => rule.query === `dialog.drawer[data-side="${side}"]`)!;
				return Object.fromEntries(
					Object.entries(own.declarations)
						.filter(([name]) => name.startsWith("padding"))
						.map(([name, value]) => [name, JSON.stringify(value).match(/safe-area-inset-\w+/g)]),
				);
			};
			const [top, bottom] = [["safe-area-inset-top"], ["safe-area-inset-bottom"]];
			const [left, right] = [["safe-area-inset-left"], ["safe-area-inset-right"]];
			const inline = [...left, ...right];
			const beside = {
				paddingTop: top,
				paddingBottom: bottom,
				paddingInlineStart: inline,
				paddingInlineEnd: inline,
			};

			expect(padding("start")).toEqual(beside);
			expect(padding("end")).toEqual(beside);
			expect(padding("top")).toEqual({ paddingTop: top, paddingLeft: left, paddingRight: right });
			expect(padding("bottom")).toEqual({
				paddingBottom: bottom,
				paddingLeft: left,
				paddingRight: right,
			});
		});

		it("drawer/reduced-motion sets every transition inside no-preference", () => {
			const moving = rules().filter((rule) =>
				Object.keys(rule.declarations).some((name) => name.startsWith("transition")),
			);
			const allowed = rules()
				.flatMap((rule) => rule.children)
				.filter((child): child is AtRule => child.type === "at-rule")
				.filter((child) => "transition" in child.declarations);

			expect(moving).toEqual([]);
			expect(allowed).toHaveLength(2);
			for (const { identifier, rule } of allowed) {
				expect(`@${identifier} ${rule}`).toBe("@media (prefers-reduced-motion: no-preference)");
			}
		});
	});

	describe("filter", () => {
		it("should filter the side axis and prune its compounds", () => {
			const s = createInstance();
			const recipe = useDrawerRecipe(s, {
				filter: { side: ["left", "right"] },
			});

			expect(Object.keys(recipe.variants!.side)).toEqual(["left", "right"]);
			// 9 surface (no side in match) + 2 sides × 3 sizes = 15
			expect(recipe.compoundVariants).toHaveLength(15);
		});
	});
});
