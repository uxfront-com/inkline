import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useProgressBarRecipe, useProgressRecipe } from "./useProgressRecipe";

/** What WCAG 1.4.11 asks for between a graphic and what's next to it. */
const MIN_CONTRAST = 3;

/**
 * The edge between the fill and the track shows the value, so every fill is checked against the
 * default track, in the light theme and the dark one. Each color is read from the recipes, so a
 * new shade there is measured here.
 */
describe("progress contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useUtilitiesPreset(s);
	useModifiersPreset(s);
	const track = useProgressRecipe(s);
	const bar = useProgressBarRecipe(s);
	const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

	function resolve(token: string, dark: boolean): string {
		const name = token.slice(1);
		const variable =
			(dark && darkTheme?.variables.find((v) => v.name === name)) ||
			s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		const value = variable.value as unknown;
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, dark);
		}
		return String(value);
	}

	/** The background token a recipe gives a color in a theme. */
	function background(recipe: typeof track | typeof bar, color: string, dark: boolean): string {
		const css = recipe.compoundVariants?.find(({ match }) => match.color === color)?.css as {
			background: string;
			"&:dark"?: { background: string };
		};
		return (dark && css["&:dark"]?.background) || css.background;
	}

	const contrast = (color: string, dark: boolean) =>
		wcagContrast(
			resolve(background(bar, color, dark), dark),
			resolve(background(track, String(track.defaultVariants?.color), dark), dark),
		);

	const themes = [
		{ theme: "light", dark: false },
		{ theme: "dark", dark: true },
	];
	const cases = Object.keys(bar.variants!.color).flatMap((color) =>
		themes.map(({ theme, dark }) => ({ color, theme, dark })),
	);

	it("covers the nine fills in both themes", () => {
		expect(cases).toHaveLength(18);
	});

	it.each(cases)(
		"progress/contrast gives the $color fill 3:1 against the track in the $theme theme",
		({ color, dark }) => {
			expect(contrast(color, dark)).toBeGreaterThanOrEqual(MIN_CONTRAST);
		},
	);

	// Both grays have to work on both tracks, so it'd be easy to end up with one color twice.
	it.each(themes)(
		"keeps the light fill lighter than the dark one in the $theme theme",
		({ dark }) => {
			const luminance = (color: string) =>
				wcagContrast(resolve(background(bar, color, dark), dark), "black");
			expect(luminance("light") / luminance("dark")).toBeGreaterThan(1.5);
		},
	);
});
