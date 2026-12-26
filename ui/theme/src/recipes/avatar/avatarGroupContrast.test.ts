import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { avatarGroupCountColors } from "./avatarGroupCount";

/** What WCAG 1.4.3 asks of text, and 1.4.11 of the outline that shows focus. */
const TEXT = 4.5;
const OUTLINE = 3;

const s = styleframe();
useDesignTokensPreset(s);
useModifiersPreset(s);
useUtilitiesPreset(s);
const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

function resolve(name: string, theme: "light" | "dark"): string {
	const variable =
		(theme === "dark" && darkTheme?.variables.find((v) => v.name === name)) ||
		s.root.variables.find((v) => v.name === name);
	if (!variable) {
		throw new Error(`Unknown token ${name}`);
	}
	const value = variable.value as unknown;
	if (typeof value === "object" && value !== null && "name" in value) {
		return resolve((value as { name: string }).name, theme);
	}
	return String(value);
}

const contrast = (a: string, b: string, theme: "light" | "dark") =>
	wcagContrast(resolve(a, theme), resolve(b, theme));

describe("avatar group contrast", () => {
	const themes = ["light", "dark"] as const;
	const states = Object.entries(avatarGroupCountColors.background).flatMap(([state, background]) =>
		themes.map((theme) => ({ state, theme, background: background[theme] })),
	);

	it("covers the count at rest, on hover and pressed, in both themes", () => {
		expect(states.map(({ state, theme }) => `${state} in ${theme}`)).toEqual([
			"rest in light",
			"rest in dark",
			"hover in light",
			"hover in dark",
			"pressed in light",
			"pressed in dark",
		]);
	});

	it.each(states)(
		"avatar-group/count-contrast: the count's text has 4.5:1, $state in $theme",
		({ background, theme }) => {
			expect(
				contrast(avatarGroupCountColors.text[theme], background, theme),
			).toBeGreaterThanOrEqual(TEXT);
		},
	);

	// The outline lies between the page and the group's ring, which has the page's color.
	it.each(themes)("avatar-group/focus-contrast: the focus ring has 3:1 in %s", (theme) => {
		expect(contrast("color.focus", "color.background", theme)).toBeGreaterThanOrEqual(OUTLINE);
	});
});
