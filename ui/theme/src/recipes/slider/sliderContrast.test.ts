import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useSliderRangeRecipe } from "./useSliderRangeRecipe";
import { useSliderRecipe } from "./useSliderRecipe";
import { useSliderThumbRecipe } from "./useSliderThumbRecipe";
import { useSliderTrackRecipe } from "./useSliderTrackRecipe";

type Theme = "light" | "dark";
type Block = Record<string, unknown>;

/**
 * `slider/contrast`: WCAG 1.4.11 asks for 3:1 around whatever people need to see to use the slider.
 * That's the thumb, against the page and the track, and the fill against the track, since the edge
 * between those two is the value. WCAG 1.4.3 asks for 4.5:1 for the marks' labels. The track itself
 * needs none: the thumb says there's a slider, and the words beside it say its value.
 *
 * A thumb is a handle with a ring, so it shows when either has 3:1 against what's next to it. A
 * disabled slider is exempt from both.
 */
describe("slider contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useUtilitiesPreset(s);
	useModifiersPreset(s);
	useSliderRecipe(s);
	const track = useSliderTrackRecipe(s);
	const range = useSliderRangeRecipe(s);
	const thumb = useSliderThumbRecipe(s);

	const darkValues: Record<string, string> = darkModeColorValues;

	function resolve(token: string, theme: Theme): string {
		const name = token.replace(/^@/, "");
		const key = name.replace(/^color\./, "");
		const dark = theme === "dark" ? darkValues[key] : undefined;
		if (dark !== undefined) {
			return dark.startsWith("@") ? resolve(dark, theme) : dark;
		}
		const variable = s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		const value = variable.value as unknown;
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, theme);
		}
		return String(value);
	}

	const ratio = (one: string, other: string, theme: Theme) =>
		wcagContrast(resolve(one, theme), resolve(other, theme));

	/** What a color of a recipe declares in a theme, the dark theme's over the base's. */
	function declared(
		recipe: { base?: unknown; compoundVariants?: Array<{ match: Block; css?: unknown }> },
		color: string,
		theme: Theme,
	): Record<string, string> {
		const css = recipe.compoundVariants?.find(
			({ match }) => match["color"] === color && !match["orientation"],
		)?.css as Block | undefined;
		if (!css) {
			throw new Error(`No ${color}`);
		}
		return {
			...(recipe.base as Record<string, string>),
			...(css as Record<string, string>),
			...(theme === "dark" ? (css["&:dark"] as Record<string, string> | undefined) : undefined),
		};
	}

	/** The token a rule of the `setup` callback gives a property, on the selectors that end this way. */
	function drawn(ending: string, property: string): string {
		const rule = s.root.children
			.filter(
				(child): child is Selector =>
					child.type === "selector" &&
					child.query.endsWith(ending) &&
					child.declarations[property] !== undefined,
			)
			.at(-1);
		const value = rule?.declarations[property] as { name?: string } | undefined;
		if (!value?.name) {
			throw new Error(`No ${property} on a selector that ends in ${ending}`);
		}
		return `@${value.name}`;
	}

	const themes = ["light", "dark"] as const;
	const colors = Object.keys(range.variants!["color"]);
	const pages: Record<Theme, Array<string>> = {
		light: [colorValues.background, colorValues.surface],
		dark: [darkModeColorValues.background, darkModeColorValues.surface],
	};
	const cases = themes.flatMap((theme) => colors.map((color) => ({ theme, color })));

	it("covers the nine colors in both themes", () => {
		expect(cases).toHaveLength(18);
		expect(Object.keys(thumb.variants!["color"])).toEqual(colors);
	});

	const railOf = (color: string, theme: Theme) => declared(track, color, theme)["background"]!;
	const fillOf = (color: string, theme: Theme) => declared(range, color, theme)["background"]!;

	/** The better of the handle's and its ring's contrast with what's next to them. */
	const thumbOn = (color: string, theme: Theme, against: string) => {
		const { background, borderColor } = declared(thumb, color, theme);
		return Math.max(ratio(background!, against, theme), ratio(borderColor!, against, theme));
	};

	it.each(cases)("shows the $color thumb on the page in $theme", ({ color, theme }) => {
		const { background, borderColor } = declared(thumb, color, theme);
		for (const page of pages[theme]) {
			const contrasts = [background!, borderColor!].map((token) =>
				wcagContrast(resolve(token, theme), page),
			);
			expect(Math.max(...contrasts)).toBeGreaterThanOrEqual(3);
		}
	});

	it.each(cases)("shows the $color thumb on the default track in $theme", ({ color, theme }) => {
		expect(thumbOn(color, theme, railOf("neutral", theme))).toBeGreaterThanOrEqual(3);
	});

	it.each(cases)("shows the $color fill on the default track in $theme", ({ color, theme }) => {
		expect(ratio(fillOf(color, theme), railOf("neutral", theme), theme)).toBeGreaterThanOrEqual(3);
	});

	// The `light` and `dark` tracks stay the same in both themes, so only the colors that stay the same
	// too have 3:1 on both. `ISlider` draws neither track.
	const steady = ["primary", "secondary", "success", "info", "error"];
	it.each(
		themes.flatMap((theme) =>
			["light", "dark"].flatMap((rail) => steady.map((color) => ({ theme, rail, color }))),
		),
	)("shows the $color fill and thumb on the $rail track in $theme", ({ theme, rail, color }) => {
		expect(ratio(fillOf(color, theme), railOf(rail, theme), theme)).toBeGreaterThanOrEqual(3);
		expect(thumbOn(color, theme, railOf(rail, theme))).toBeGreaterThanOrEqual(3);
	});

	it.each(themes)("gives the marks' labels 4.5:1 on the page in %s", (theme) => {
		const label = drawn('[data-slot="marks"]', "color");
		for (const page of pages[theme]) {
			expect(wcagContrast(resolve(label, theme), page)).toBeGreaterThanOrEqual(4.5);
		}
	});

	it.each(themes)("shows the focus ring on the page in %s", (theme) => {
		const ring = drawn('[data-slot="thumb"]:nth-of-type(3)', "outlineColor");
		for (const page of pages[theme]) {
			expect(wcagContrast(resolve(ring, theme), page)).toBeGreaterThanOrEqual(3);
		}
	});

	it.each(themes)("shows the invalid fill and thumb in %s", (theme) => {
		const invalid = '[aria-invalid="true"])';
		const fill = drawn(`${invalid} > [data-slot="track"] > [data-slot="fill"]`, "background");
		const handle = drawn(`${invalid} > [data-slot="thumb"]`, "background");
		const rail = railOf("neutral", theme);
		expect(ratio(fill, rail, theme)).toBeGreaterThanOrEqual(3);
		expect(ratio(handle, rail, theme)).toBeGreaterThanOrEqual(3);
		for (const page of pages[theme]) {
			expect(wcagContrast(resolve(handle, theme), page)).toBeGreaterThanOrEqual(3);
		}
	});
});
