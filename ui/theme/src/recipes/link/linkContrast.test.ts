import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { wcagContrast } from "culori";

import { useLinkRecipe } from "./useLinkRecipe";

type Theme = "light" | "dark";
type Color = "primary" | "neutral";

/**
 * WCAG 1.4.3 asks for 4.5:1 between a link's text and its background, and
 * 1.4.11 for 3:1 between its focus ring and the page. This reads each color
 * from the recipe's CSS and measures it on the page's background and surface,
 * in both themes. No state changes the text's color, so rest covers them all.
 * A `neutral` link has the color of the text around it, so it's measured in
 * the theme's two text colors.
 */
describe("link contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useLinkRecipe(s);
	const css = consumeCSS(s.root, s.options);
	const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

	/** The color a token has in a theme, through every token it points at. */
	function resolve(name: string, theme: Theme): string {
		const variable =
			(theme === "dark" && darkTheme?.variables.find((v) => v.name === name)) ||
			s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${name}`);
		}
		const value = variable.value as unknown;
		return typeof value === "object" && value !== null && "name" in value
			? resolve((value as { name: string }).name, theme)
			: String(value);
	}

	/** The value `property` has in the rules of `selector`, with a token as its name. */
	function declared(selector: string, property: string): string {
		const rule = css
			.split(`\n${selector} {`)
			.slice(1)
			.map((text) => text.slice(0, text.indexOf("\n}")))
			.find((text) => text.includes(`\t${property}: `));
		expect(rule, `${selector} sets ${property}`).toBeDefined();
		return rule!.split(`\t${property}: `)[1]!.split(";")[0]!;
	}
	const token = (value: string) => /var\(--(.+?)\)/.exec(value)![1]!.replaceAll("--", ".");

	const rules: Record<Theme, string> = {
		light: ":where(.link)",
		dark: ':where(:is(.dark-theme, [data-theme="dark"]) .link)',
	};

	/** The colors a link's text can have. */
	function textColors(theme: Theme, color: Color): Array<string> {
		if (color === "neutral") {
			expect(declared(":where(.link.-color-neutral)", "--link--color")).toBe("currentColor");
			return [resolve("color.text", theme), resolve("color.text-weak", theme)];
		}
		return [resolve(token(declared(rules[theme], "--link--color")), theme)];
	}

	const pages: Record<Theme, Array<string>> = {
		light: [colorValues.background, colorValues.surface],
		dark: [darkModeColorValues.background, darkModeColorValues.surface],
	};
	const themes = ["light", "dark"] as const;

	it.each(
		themes.flatMap((theme) => (["primary", "neutral"] as const).map((c) => [c, theme] as const)),
	)("link/contrast gives a %s link at least 4.5:1 in the %s theme", (color, theme) => {
		for (const page of pages[theme]) {
			for (const text of textColors(theme, color)) {
				expect(wcagContrast(text, page), `${text} on ${page}`).toBeGreaterThanOrEqual(4.5);
			}
		}
	});

	it.each(themes)(
		"link/focus-visible gives the focus ring at least 3:1 in the %s theme",
		(theme) => {
			const ring = resolve(token(declared(".link:focus-visible", "outline")), theme);
			for (const page of pages[theme]) {
				expect(wcagContrast(ring, page), `${ring} on ${page}`).toBeGreaterThanOrEqual(3);
			}
		},
	);
});
