import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";
import { useModifiersPreset } from "@styleframe/theme";
import { useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { describe, expect, it } from "vitest";

import { useSwitchFieldRecipe } from "./useSwitchFieldRecipe";

type Block = Record<string, unknown>;

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useUtilitiesPreset(s);
	useModifiersPreset(s);
	return s;
}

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

// A block of declarations as the recipe writes them.
function writtenBlock(block: Block): Block {
	return Object.fromEntries(Object.entries(block).map(([key, value]) => [key, written(value)]));
}

/** Every rule the recipe's `setup` callback adds for a selector, in order. */
function rules(s: ReturnType<typeof styleframe>, query: string): Array<Selector> {
	return s.root.children.filter(
		(child): child is Selector => child.type === "selector" && child.query === query,
	);
}

/** The declarations a setup selector sets outside any media query. */
function declarations(s: ReturnType<typeof styleframe>, query: string): Block | undefined {
	const found = rules(s, query).find((rule) => Object.keys(rule.declarations).length > 0);
	return found && writtenBlock(found.declarations);
}

/** The declarations a setup selector sets inside a media query. */
function mediaDeclarations(
	s: ReturnType<typeof styleframe>,
	query: string,
	media: string,
): Block | undefined {
	for (const rule of rules(s, query)) {
		const atRule = rule.children.find(
			(child): child is AtRule =>
				child.type === "at-rule" && child.identifier === "media" && child.rule === media,
		);
		if (atRule) {
			return writtenBlock(atRule.declarations);
		}
	}
	return undefined;
}

const track = '.switch [data-slot="track"]';
const thumb = '.switch [data-slot="thumb"]';
const when = (state: string, part: "track" | "thumb") =>
	`.switch:has(.switch-field${state}) [data-slot="${part}"]`;
const forced = "(forced-colors: active)";

describe("useSwitchFieldRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const s = createInstance();
		const recipe = useSwitchFieldRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("switch-field");
	});

	it("should build against the design-tokens, utilities, and modifiers presets", () => {
		const s = createInstance();

		// Reproduces the real init environment: every declared property must
		// resolve to a registered utility (e.g. -webkit-appearance).
		expect(() => useSwitchFieldRecipe(s)).not.toThrow();
	});

	it("lays the input over the track, invisible, at the label's inline start", () => {
		const s = createInstance();
		const recipe = useSwitchFieldRecipe(s);

		expect(recipe.base).toMatchObject({
			appearance: "none",
			boxSizing: "border-box",
			position: "absolute",
			insetInlineStart: "0",
			top: "0",
			bottom: "0",
			marginBlock: "auto",
			opacity: "0",
			cursor: "pointer",
		});
		// Nothing about the switch is drawn on the input any more.
		for (const property of ["backgroundImage", "backgroundColor", "borderColor", "outlineColor"]) {
			expect(recipe.base, property).not.toHaveProperty(property);
		}
	});

	it("draws the track as a bordered pill that takes no pointer events", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		expect(declarations(s, track)).toMatchObject({
			position: "relative",
			boxSizing: "border-box",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			borderRadius: "@border-radius.full",
			pointerEvents: "none",
			transitionProperty: "background-color, border-color",
		});
	});

	it("draws a white, round thumb at the track's inline start", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		expect(declarations(s, thumb)).toMatchObject({
			position: "absolute",
			insetInlineStart: "0.125rem",
			borderRadius: "@border-radius.full",
			backgroundColor: "@color.white",
			transitionProperty: "inset-inline-start",
		});
	});

	it("switch/contrast gives each unchecked track a 3:1 border and its own thumb", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		expect(declarations(s, when(".-color-neutral", "track"))).toEqual({
			backgroundColor: "@color.gray-450",
			borderColor: "@color.gray-450",
		});
		expect(declarations(s, when(".-color-dark", "track"))).toEqual({
			backgroundColor: "@color.gray-700",
			borderColor: "@color.gray-450",
		});
		expect(declarations(s, when(".-color-light", "track"))).toEqual({
			backgroundColor: "@color.gray-200",
			borderColor: "@color.gray-500",
		});
		expect(declarations(s, when(".-color-light", "thumb"))).toEqual({
			backgroundColor: "@color.gray-600",
		});
		expect(rules(s, when(".-color-neutral", "thumb"))).toEqual([]);
		expect(rules(s, when(".-color-dark", "thumb"))).toEqual([]);
		expect(declarations(s, when(":checked", "thumb"))).toEqual({
			backgroundColor: "@color.white",
		});
	});

	it("adds a hook class for each color and size, and keeps the color and size axes", () => {
		const s = createInstance();
		const recipe = useSwitchFieldRecipe(s);

		expect(recipe.compoundVariants!.map((cv) => [cv.match, cv.className])).toEqual([
			[{ color: "light" }, "-color-light"],
			[{ color: "dark" }, "-color-dark"],
			[{ color: "neutral" }, "-color-neutral"],
			[{ size: "xs" }, "-size-xs"],
			[{ size: "sm" }, "-size-sm"],
			[{ size: "md" }, "-size-md"],
			[{ size: "lg" }, "-size-lg"],
			[{ size: "xl" }, "-size-xl"],
		]);
	});

	it("switch/more-than-colour fills the track and moves the thumb to the inline end when checked", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		expect(declarations(s, when(":checked", "track"))).toEqual({
			backgroundColor: "@color.primary",
			borderColor: "@color.primary",
		});
		expect(declarations(s, when(".-size-md:checked", "thumb"))).toEqual({
			insetInlineStart: "calc(100% - 1rem - 0.125rem)",
		});
	});

	it("switch/state-cascade draws each state after the colors, so it wins at the same specificity", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		const order = s.root.children
			.filter((child): child is Selector => child.type === "selector")
			.map((child) => child.query);
		const lastColor = Math.max(
			...["light", "dark", "neutral"].map((color) =>
				order.indexOf(when(`.-color-${color}`, "track")),
			),
		);
		for (const state of [":checked", ":focus-visible", '[aria-invalid="true"]', ":disabled"]) {
			expect(order.indexOf(when(state, "track")), state).toBeGreaterThan(lastColor);
		}
		expect(order.indexOf(when(":checked", "thumb"))).toBeGreaterThan(
			order.indexOf(when(".-color-light", "thumb")),
		);
		// Invalid wins over checked, so an invalid switch that's on keeps its
		// error border.
		expect(order.indexOf(when('[aria-invalid="true"]', "track"))).toBeGreaterThan(
			order.indexOf(when(":checked", "track")),
		);
	});

	it("switch/focus-visible draws a 2px @color.focus outline outside the track", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		expect(declarations(s, when(":focus-visible", "track"))).toEqual({
			outlineWidth: "2px",
			outlineStyle: "solid",
			outlineColor: "@color.focus",
			outlineOffset: "2px",
		});
	});

	it("switch/focus-visible keeps the focus ring in every state", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		for (const rule of s.root.children.filter(
			(child): child is Selector => child.type === "selector" && child.query.startsWith(".switch"),
		)) {
			if (rule.query.includes(":focus-visible")) {
				continue;
			}
			expect(rule.declarations, rule.query).not.toHaveProperty("outlineColor");
			for (const atRule of rule.children as Array<AtRule>) {
				expect(atRule.declarations, rule.query).not.toHaveProperty("outlineColor");
			}
		}
	});

	it("switch/resizable sizes the input, the track and the thumb in rem", () => {
		const s = createInstance();
		const recipe = useSwitchFieldRecipe(s);

		const sizes = {
			xs: { width: "1.75rem", height: "1rem" },
			sm: { width: "2rem", height: "1.125rem" },
			md: { width: "2.25rem", height: "1.25rem" },
			lg: { width: "2.75rem", height: "1.5rem" },
			xl: { width: "3.25rem", height: "1.75rem" },
		};
		const thumbs = { xs: "0.75rem", sm: "0.875rem", md: "1rem", lg: "1.25rem", xl: "1.5rem" };
		expect(recipe.variants!.size).toEqual(sizes);
		for (const [size, box] of Object.entries(sizes)) {
			const diameter = thumbs[size as keyof typeof thumbs];
			expect(declarations(s, when(`.-size-${size}`, "track")), size).toEqual(box);
			expect(declarations(s, when(`.-size-${size}`, "thumb")), size).toEqual({
				width: diameter,
				height: diameter,
			});
			expect(declarations(s, when(`.-size-${size}:checked`, "thumb")), size).toEqual({
				insetInlineStart: `calc(100% - ${diameter} - 0.125rem)`,
			});
		}
	});

	it("switch sizes emit xs and xl tracks, as the Open Components size table sets at 16px text", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		const css = consumeCSS(s.root, s.options);
		// xs: 28 × 16px, with a 12px thumb. xl: 52 × 28px, with a 24px thumb.
		for (const declaration of [
			"width: 1.75rem;",
			"height: 1rem;",
			"width: 0.75rem;",
			"width: 3.25rem;",
			"height: 1.75rem;",
			"width: 1.5rem;",
		]) {
			expect(css).toContain(declaration);
		}
	});

	it("switch/stable-size changes no size in any state", () => {
		const s = createInstance();
		const recipe = useSwitchFieldRecipe(s);

		const sizing = ["width", "height", "borderWidth", "padding", "margin"];
		const stateBlocks = Object.entries(recipe.base!).filter(
			([, value]) => typeof value === "object",
		);
		expect(stateBlocks.length).toBeGreaterThan(0);
		for (const [key, value] of stateBlocks) {
			for (const property of sizing) {
				expect(value, key).not.toHaveProperty(property);
			}
		}
		// No state rule on the track or the thumb changes a size either, in or
		// out of forced colors mode. Only the size hooks set one.
		const states = s.root.children.filter(
			(child): child is Selector =>
				child.type === "selector" &&
				child.query.startsWith(".switch:has(") &&
				!child.query.includes(".-size-"),
		);
		expect(states.length).toBeGreaterThan(0);
		for (const rule of states) {
			for (const block of [
				rule.declarations,
				...(rule.children as Array<AtRule>).map((r) => r.declarations),
			]) {
				for (const property of sizing) {
					expect(block, rule.query).not.toHaveProperty(property);
				}
			}
		}
		// The invalid border's second pixel is drawn inside.
		const invalid = declarations(s, when('[aria-invalid="true"]', "track"))!;
		expect(invalid.boxShadow).toMatch(/^inset /);
	});

	it("switch/state-selectors styles states from the native input's attributes", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		const queries = s.root.children
			.filter((child): child is Selector => child.type === "selector")
			.map((child) => child.query)
			.filter((query) => query.startsWith(".switch:has("));
		for (const state of [
			":checked",
			":disabled",
			'[aria-invalid="true"]',
			'[aria-readonly="true"]',
		]) {
			expect(queries, state).toContain(when(state, "track"));
		}
		for (const query of queries) {
			expect(query).not.toMatch(/:(invalid|read-only|readonly)[):]/);
		}
	});

	it("switch/invalid-state shows an error border, doubled inside, checked or not", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		expect(declarations(s, when('[aria-invalid="true"]', "track"))).toEqual({
			borderColor: "@color.error",
			boxShadow: "inset 0 0 0 1px @color.error",
		});
	});

	it("switch/read-only shows a dashed border against the page", () => {
		const s = createInstance();
		const recipe = useSwitchFieldRecipe(s);

		expect(declarations(s, when('[aria-readonly="true"]', "track"))).toEqual({
			borderStyle: "@border-style.dashed",
			backgroundClip: "padding-box",
		});
		expect(recipe.base?.["&:aria-readonly"]).toEqual({ cursor: "default" });
	});

	it("switch/hover-capable leaves no bare hover style", () => {
		const s = createInstance();
		const recipe = useSwitchFieldRecipe(s);

		const keys = [
			...Object.keys(recipe.base!),
			...s.root.children
				.filter((child): child is Selector => child.type === "selector")
				.map((child) => child.query),
		];
		expect(keys.length).toBeGreaterThan(0);
		expect(
			keys.filter((key) => key.includes("hover") && !key.includes("hover-capable:hover")),
		).toEqual([]);
	});

	it("switch/reduced-motion stops the thumb sliding", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		expect(mediaDeclarations(s, thumb, "(prefers-reduced-motion: reduce)")).toEqual({
			transitionProperty: "none",
		});
	});

	it("switch/forced-colors opts the track out and draws the track and thumb in system colors", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		expect(mediaDeclarations(s, when('[type="checkbox"]', "track"), forced)).toEqual({
			forcedColorAdjust: "none",
			backgroundColor: "Canvas",
			borderColor: "CanvasText",
		});
		expect(mediaDeclarations(s, when('[type="checkbox"]', "thumb"), forced)).toEqual({
			backgroundColor: "CanvasText",
		});
		expect(mediaDeclarations(s, when(":checked", "track"), forced)).toEqual({
			backgroundColor: "Highlight",
			borderColor: "Highlight",
		});
		expect(mediaDeclarations(s, when(":checked", "thumb"), forced)).toEqual({
			backgroundColor: "HighlightText",
		});
	});

	it("switch/forced-colors keeps the focus, invalid and disabled states visible", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		expect(mediaDeclarations(s, when(":focus-visible", "track"), forced)).toEqual({
			outlineColor: "Highlight",
		});
		expect(mediaDeclarations(s, when('[aria-invalid="true"]', "track"), forced)).toEqual({
			borderColor: "CanvasText",
			boxShadow: "inset 0 0 0 1px CanvasText",
		});
		expect(mediaDeclarations(s, when(":disabled", "track"), forced)).toEqual({
			backgroundColor: "Canvas",
			borderColor: "GrayText",
			boxShadow: "none",
			opacity: "1",
		});
		expect(mediaDeclarations(s, when(":disabled", "thumb"), forced)).toEqual({
			backgroundColor: "GrayText",
		});
	});

	it("switch/forced-colors draws its system colors last, so each wins over the rule it replaces", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		const selectors = s.root.children.filter(
			(child): child is Selector => child.type === "selector" && child.query.startsWith(".switch"),
		);
		const isForced = (rule: Selector) =>
			(rule.children as Array<AtRule>).some((child) => child.rule === forced);
		const first = selectors.findIndex(isForced);
		expect(first).toBeGreaterThan(0);
		expect(selectors.slice(first).every(isForced)).toBe(true);
	});

	it("switch/more-contrast draws the neutral border in the text color, and keeps the light and dark borders", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		const more = "(prefers-contrast: more)";
		expect(mediaDeclarations(s, when(".-color-neutral", "track"), more)).toEqual({
			borderColor: "@color.text",
		});
		expect(mediaDeclarations(s, when(".-color-light", "track"), more)).toBeUndefined();
		expect(mediaDeclarations(s, when(".-color-dark", "track"), more)).toBeUndefined();
	});

	it("switch/mirrors-in-rtl places the thumb with logical properties only", () => {
		const s = createInstance();
		useSwitchFieldRecipe(s);

		const thumbs = s.root.children.filter(
			(child): child is Selector =>
				child.type === "selector" && child.query.endsWith('[data-slot="thumb"]'),
		);
		expect(thumbs.length).toBeGreaterThan(0);
		for (const rule of thumbs) {
			for (const property of [
				"left",
				"right",
				"marginLeft",
				"marginRight",
				"translate",
				"transform",
			]) {
				expect(rule.declarations, rule.query).not.toHaveProperty(property);
			}
		}
	});

	it("should dim the disabled track", () => {
		const s = createInstance();
		const recipe = useSwitchFieldRecipe(s);

		expect(declarations(s, when(":disabled", "track"))).toEqual({ opacity: "0.5" });
		expect(recipe.base?.["&:disabled"]).toEqual({ cursor: "not-allowed" });
	});

	describe("variants", () => {
		it("should have all color variants", () => {
			const s = createInstance();
			const recipe = useSwitchFieldRecipe(s);

			expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		});

		it("should have size variants", () => {
			const s = createInstance();
			const recipe = useSwitchFieldRecipe(s);

			expect(Object.keys(recipe.variants!.size)).toEqual(["xs", "sm", "md", "lg", "xl"]);
		});
	});

	it("should have correct default variants", () => {
		const s = createInstance();
		const recipe = useSwitchFieldRecipe(s);

		expect(recipe.defaultVariants).toEqual({
			color: "neutral",
			size: "md",
		});
	});

	describe("config overrides", () => {
		it("should allow overriding base styles", () => {
			const s = createInstance();
			const recipe = useSwitchFieldRecipe(s, {
				base: { display: "block" },
			});

			expect(recipe.base?.display).toBe("block");
		});
	});

	describe("filter", () => {
		it("should filter color variants and prune compound variants", () => {
			const s = createInstance();
			const recipe = useSwitchFieldRecipe(s, {
				filter: { color: ["neutral"] },
			});

			expect(Object.keys(recipe.variants!.color)).toEqual(["neutral"]);
			expect(recipe.compoundVariants!.map((cv) => cv.className)).toEqual([
				"-color-neutral",
				"-size-xs",
				"-size-sm",
				"-size-md",
				"-size-lg",
				"-size-xl",
			]);
		});

		it("should adjust default variants when filtered out", () => {
			const s = createInstance();
			const recipe = useSwitchFieldRecipe(s, {
				filter: { color: ["light"] },
			});

			expect(recipe.defaultVariants?.color).toBeUndefined();
		});
	});
});
