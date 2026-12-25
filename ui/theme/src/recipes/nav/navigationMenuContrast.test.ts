import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { blend, formatRgb, parse, wcagContrast } from "culori";

import { useNavigationMenuRecipe } from "./useNavigationMenuRecipe";

type Theme = "light" | "dark";
const themes = ["light", "dark"] as const;
const colors = ["light", "dark", "neutral"] as const;
const variants = ["ghost", "link"] as const;

const DARK = '.dark-theme, [data-theme="dark"]';
/** What text needs against its background (WCAG 1.4.3), and what a line, an icon and a ring do (1.4.11). */
const TEXT = 4.5;
const GRAPHIC = 3;

/**
 * Reads the navigation's colors from the CSS, the way the browser puts them together for each `color`
 * and `variant` in each theme, and measures them on everything they can be on: the page's background
 * and surface, an open panel, and a link or a button that's hovered or pressed on either.
 */
describe("navigation menu contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useNavigationMenuRecipe(s);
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

	/** The bodies of the rules of exactly `selector`. */
	const bodies = (selector: string) =>
		css
			.split(`\n${selector} {`)
			.slice(1)
			.map((text) => text.slice(0, text.indexOf("\n}")));

	/** The navigation's own tokens for a look, each set by the last rule that applies. */
	function tokens(color: string, variant: string, theme: Theme): Map<string, string> {
		const applied = [
			":where(.navigation-menu)",
			...(theme === "dark" ? [`:where(:is(${DARK}) .navigation-menu)`] : []),
			`:where(.navigation-menu.-color-${color})`,
			`:where(.navigation-menu.-variant-${variant})`,
		];
		const found = new Map<string, string>();
		for (const body of applied.flatMap(bodies)) {
			for (const [, name, value] of body.matchAll(/--navigation-menu--([\w-]+): ([^;]+);/g)) {
				found.set(name!, value!);
			}
		}
		return found;
	}

	/** `value` painted over `background`, with `currentColor` as `text`. */
	function painted(value: string, background: string, text: string, theme: Theme): string {
		const mix = /^color-mix\(in srgb, currentColor ([\d.]+)%, transparent\)$/.exec(value);
		if (mix) {
			return formatRgb(blend([background, { ...parse(text)!, alpha: Number(mix[1]) / 100 }]));
		}
		if (value === "transparent") {
			return background;
		}
		if (value === "currentColor") {
			return text;
		}
		const name = /^var\(--(.+)\)$/.exec(value)?.[1];
		if (!name) {
			throw new Error(`Can't tell the color of ${value}`);
		}
		return resolve(name.replaceAll("--", "."), theme);
	}

	const pages: Record<Theme, Array<string>> = {
		light: [colorValues.background, colorValues.surface],
		dark: [darkModeColorValues.background, darkModeColorValues.surface],
	};

	/** Every color of a look, and the backgrounds it's on. */
	function look(color: (typeof colors)[number], variant: string, theme: Theme) {
		const own = tokens(color, variant, theme);
		const read = (name: string, background: string, text = "") =>
			painted(own.get(name)!, background, text, theme);
		const text = read("color", "");
		const panel = read("panel--background", "");
		// `light` and `dark` are for one background each, whatever the theme is.
		const row = pages[color === "neutral" ? theme : color];
		const resting = [...row, panel];
		const states = resting.flatMap((background) => [
			background,
			read("hover--background", background, text),
			read("active--background", background, text),
		]);
		return { read, text, panel, resting, states };
	}

	const looks = colors.flatMap((color) =>
		variants.flatMap((variant) => themes.map((theme) => [color, variant, theme] as const)),
	);

	it.each(looks)(
		"navigation-menu/text-contrast gives %s %s text at least 4.5:1 in the %s theme, at rest, hovered and pressed",
		(color, variant, theme) => {
			const { text, states } = look(color, variant, theme);
			expect(states).toHaveLength(9);
			for (const background of states) {
				expect(wcagContrast(text, background), `${text} on ${background}`).toBeGreaterThanOrEqual(
					TEXT,
				);
			}
		},
	);

	it.each(looks)(
		"navigation-menu/text-contrast gives a %s %s description and group heading at least 4.5:1 in the %s theme",
		(color, variant, theme) => {
			const { read, text, panel } = look(color, variant, theme);
			const description = read("description--color", panel, text);
			expect(wcagContrast(description, panel), `${description} on ${panel}`).toBeGreaterThanOrEqual(
				TEXT,
			);
		},
	);

	it.each(looks)(
		"navigation-menu/mark-contrast gives the %s %s current line at least 3:1 in the %s theme, at rest, hovered and pressed",
		(color, variant, theme) => {
			const { read, states } = look(color, variant, theme);
			for (const background of states) {
				const line = read("current--color", background);
				expect(wcagContrast(line, background), `${line} on ${background}`).toBeGreaterThanOrEqual(
					GRAPHIC,
				);
			}
		},
	);

	it.each(looks)(
		"navigation-menu/mark-contrast gives the %s %s focus ring at least 3:1 in the %s theme",
		(color, variant, theme) => {
			const rule = css
				.split("\n}")
				.find((body) => /li a:focus-visible \{\n\toutline: /.test(body))!;
			const value = /outline: 2px solid ([^;]+);/.exec(rule)![1]!;
			const { text, resting } = look(color, variant, theme);
			for (const background of resting) {
				const ring = painted(value, background, text, theme);
				expect(wcagContrast(ring, background), `${ring} on ${background}`).toBeGreaterThanOrEqual(
					GRAPHIC,
				);
			}
		},
	);

	it("navigation-menu/mark-contrast draws the arrow in the text's color, which is measured above", () => {
		expect(css).not.toMatch(/\[data-slot="trigger"\][^{\n]* > svg \{[^}]*\t(?:color|stroke):/);
	});
});
