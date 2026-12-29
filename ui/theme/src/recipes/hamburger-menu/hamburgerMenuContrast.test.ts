import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useHamburgerMenuRecipe } from "./useHamburgerMenuRecipe";

type Declarations = Record<string, unknown>;
type Theme = "light" | "dark";
const themes = ["light", "dark"] as const;
const colors = ["neutral", "light", "dark"] as const;

/** What text needs against its background (WCAG 1.4.3), and what the bars and the ring do (1.4.11). */
const TEXT = 4.5;
const GRAPHIC = 3;

const HOVER = ".hamburger-menu:hover:not(:disabled)";
const PRESSED = ".hamburger-menu:active:not(:disabled)";

/**
 * Each state, with the rules that set its look over the base's, in order. Open changes the bars' shape
 * and none of their colors, so its test is that the recipe's `active` axis sets none. WCAG exempts the
 * disabled state, so it's left out, and the recipe has no variants.
 */
const states = {
	"at rest": [],
	hovered: [HOVER],
	open: [],
	focused: [],
	"focused, with the pointer on it": [HOVER],
	pressed: [HOVER, PRESSED],
} as const;

/** The bars and the word take the button's own color, and everything is measured as it's painted. */
describe("hamburger menu contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useHamburgerMenuRecipe(s);
	const css = consumeCSS(s.root, s.options);
	const base = recipe.base as Declarations;
	const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

	/** The color a `@color.…` reference has in a theme. */
	function resolve(reference: string, theme: Theme): string {
		const name = reference.slice(1);
		const variable =
			(theme === "dark" && darkTheme?.variables.find((v) => v.name === name)) ||
			s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${reference}`);
		}
		const value = variable.value as unknown;
		return typeof value === "object" && value !== null && "name" in value
			? resolve(`@${(value as { name: string }).name}`, theme)
			: String(value);
	}

	/** The CSS of the rule of exactly `selector`. */
	function body(selector: string): string {
		const text = css.split(`\n${selector} {`)[1];
		if (text === undefined) {
			throw new Error(`No rule for ${selector}`);
		}
		return text.slice(0, text.indexOf("\n}"));
	}

	const over = (background: string, color: string, alpha: number) =>
		formatHex(interpolate([background, color], "rgb")(alpha));

	/** The surfaces each color is for. `light` and `dark` are for one, whatever the theme is. */
	const surfaces = (color: (typeof colors)[number], theme: Theme): Array<string> => {
		if (color !== "neutral") {
			return [resolve(color === "light" ? "@color.white" : "@color.gray-900", theme)];
		}
		const page = theme === "dark" ? darkModeColorValues : colorValues;
		return [page.background, page.surface];
	};

	/** The lowest ratio of the bars or the word, and of the ring, over the surfaces a color is for. */
	function measure(color: (typeof colors)[number], theme: Theme, state: keyof typeof states) {
		const rules = recipe.compoundVariants!.find(({ match }) => match.color === color)!
			.css as Declarations;
		const dark = theme === "dark" ? (rules["&:dark"] as Declarations) : undefined;
		const own = resolve(String({ ...rules, ...dark }.color), theme);
		const ring = resolve(String((base["&:focus-visible"] as Declarations).outlineColor), theme);

		const applied: ReadonlyArray<string> = states[state];
		let opacity = applied.includes(HOVER) ? Number((base["&:hover"] as Declarations).opacity) : 1;
		let tint = 0;
		for (const text of applied.map(body)) {
			opacity = Number(/opacity: ([\d.]+);/.exec(text)?.[1] ?? opacity);
			const mix = /background: color-mix\(in srgb, currentColor (\d+)%, transparent\);/.exec(text);
			tint = mix ? Number(mix[1]) / 100 : tint;
		}
		const ratios = surfaces(color, theme).map((surface) => ({
			// Under a fade, the button's own background fades with the bars.
			front: wcagContrast(
				over(surface, own, opacity),
				over(surface, over(surface, own, tint), opacity),
			),
			ring: wcagContrast(over(surface, ring, opacity), surface),
		}));
		return {
			front: Math.min(...ratios.map(({ front }) => front)),
			ring: Math.min(...ratios.map((ratio) => ratio.ring)),
		};
	}

	const looks = colors.flatMap((color) =>
		themes.flatMap((theme) =>
			(Object.keys(states) as Array<keyof typeof states>).map(
				(state) => [color, theme, state] as const,
			),
		),
	);

	it.each(looks)(
		"hamburger-menu/bars-contrast gives the %s bars and focus ring 3:1 in the %s theme, %s",
		(color, theme, state) => {
			const { front, ring } = measure(color, theme, state);
			expect(front).toBeGreaterThanOrEqual(GRAPHIC);
			expect(ring).toBeGreaterThanOrEqual(GRAPHIC);
		},
	);

	it.each(looks)(
		"hamburger-menu/text-contrast gives the %s word 4.5:1 in the %s theme, %s",
		(color, theme, state) => {
			expect(measure(color, theme, state).front).toBeGreaterThanOrEqual(TEXT);
		},
	);

	it("hamburger-menu/bars-contrast draws the bars in the button's own color, open too", () => {
		for (const bar of ["", "::before", "::after"]) {
			expect(body(`.hamburger-menu-inner${bar}`)).toContain("background: currentColor;");
		}
		for (const [selector] of css.matchAll(/^\.hamburger-menu\S*\.-active .*(?= \{$)/gm)) {
			expect(body(selector)).not.toMatch(/background|color/);
		}
		expect(recipe.variants!.active).toEqual({ true: {}, false: {} });
	});
});
