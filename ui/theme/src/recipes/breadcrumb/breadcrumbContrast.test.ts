import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { wcagContrast } from "culori";

import { useLinkRecipe } from "../link";
import { useBreadcrumbRecipe } from "./useBreadcrumbRecipe";

type Theme = "light" | "dark";

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and its background, and 1.4.11 for
 * 3:1 between a focus ring and the page. This reads the colors of the steps,
 * the button for the collapsed steps and the current page from the CSS, and
 * measures each on the page's background and surface, in both themes. No state
 * changes the text's color, so rest covers them all. What's `currentColor`
 * takes the color of the text around the trail, so it's measured in the
 * theme's two text colors.
 */
describe("breadcrumb contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useLinkRecipe(s);
	useBreadcrumbRecipe(s);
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

	/** The value `property` has in the rules of `selector`. */
	function declared(selector: string, property: string): string {
		const rule = css
			.split(`\n${selector} {`)
			.slice(1)
			.map((text) => text.slice(0, text.indexOf("\n}")))
			.find((text) => text.includes(`\t${property}: `));
		expect(rule, `${selector} sets ${property}`).toBeDefined();
		return rule!.split(`\t${property}: `)[1]!.split(";")[0]!;
	}

	/** The colors a declared value can come to. */
	function colors(value: string, theme: Theme): Array<string> {
		if (value === "currentColor") {
			return [resolve("color.text", theme), resolve("color.text-weak", theme)];
		}
		return [resolve(/var\(--(.+?)\)/.exec(value)![1]!.replaceAll("--", "."), theme)];
	}

	const dark = (name: string) => `:where(:is(.dark-theme, [data-theme="dark"]) .${name})`;
	/** Each text's color, by the trail's `color`. */
	const texts = {
		"primary step": (theme: Theme) =>
			declared(theme === "dark" ? dark("link") : ":where(.link)", "--link--color"),
		"neutral step": () => declared(":where(.link.-color-neutral)", "--link--color"),
		"primary button": (theme: Theme) =>
			declared(
				theme === "dark" ? dark("breadcrumb") : ":where(.breadcrumb)",
				"--breadcrumb--trigger--color",
			),
		"neutral button": () =>
			declared(':where(.breadcrumb[data-color="neutral"])', "--breadcrumb--trigger--color"),
		"current page": () => declared(":where(.breadcrumb)", "--breadcrumb--current--color"),
	};

	const pages: Record<Theme, Array<string>> = {
		light: [colorValues.background, colorValues.surface],
		dark: [darkModeColorValues.background, darkModeColorValues.surface],
	};
	const themes = ["light", "dark"] as const;

	it.each(
		themes.flatMap((theme) =>
			(Object.keys(texts) as Array<keyof typeof texts>).map((name) => [name, theme] as const),
		),
	)("breadcrumb/contrast gives the %s at least 4.5:1 in the %s theme", (name, theme) => {
		for (const page of pages[theme]) {
			for (const text of colors(texts[name](theme), theme)) {
				expect(wcagContrast(text, page), `${text} on ${page}`).toBeGreaterThanOrEqual(4.5);
			}
		}
	});

	it.each(themes)(
		"breadcrumb/focus-visible gives the button's focus ring at least 3:1 in the %s theme",
		(theme) => {
			const rule = css
				.split("\n}")
				.find((text) => text.includes('[data-slot="trigger"]:focus-visible {\n\toutline: '))!;
			const [ring] = colors(rule.split("outline: ")[1]!.split(";")[0]!, theme);
			for (const page of pages[theme]) {
				expect(wcagContrast(ring!, page), `${ring} on ${page}`).toBeGreaterThanOrEqual(3);
			}
		},
	);
});
