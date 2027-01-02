import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useNavigationMenuRecipe } from "../navigation-menu";
import { useNavbarRecipe } from "./useNavbarRecipe";

type Theme = "light" | "dark";
const themes = ["light", "dark"] as const;
const colors = ["light", "dark", "neutral"] as const;

const DARK = '.dark-theme, [data-theme="dark"]';
/** What text needs against its background (WCAG 1.4.3), and what a line, an icon and a ring do (1.4.11). */
const TEXT = 4.5;
const GRAPHIC = 3;

/**
 * Reads the bar's colors, and the Navigation Menu's of the same `color`, from the CSS, the way the
 * browser puts them together in each theme, and measures what's on the bar against its background.
 */
describe("navbar contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useNavbarRecipe(s);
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

	/** A component's own tokens for a color, each set by the last rule that applies. */
	function tokens(component: string, color: string, theme: Theme): Map<string, string> {
		const applied = [
			`:where(.${component})`,
			...(theme === "dark" ? [`:where(:is(${DARK}) .${component})`] : []),
			`:where(.${component}.-color-${color})`,
		];
		const found = new Map<string, string>();
		for (const body of applied.flatMap(bodies)) {
			for (const [, name, value] of body.matchAll(
				new RegExp(`--${component}--([\\w-]+): ([^;]+);`, "g"),
			)) {
				found.set(name!, value!);
			}
		}
		return found;
	}

	/** `value` painted over `background`, with `currentColor` as `text`. */
	function painted(value: string, background: string, text: string, theme: Theme): string {
		const mix = /^color-mix\(in srgb, currentColor ([\d.]+)%, transparent\)$/.exec(value);
		if (mix) {
			return formatHex(interpolate([background, text], "rgb")(Number(mix[1]) / 100));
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

	/** Every color of the bar and of what's on it. */
	function look(color: string, theme: Theme) {
		const bar = tokens("navbar", color, theme);
		const menu = tokens("navigation-menu", color, theme);
		const background = painted(bar.get("background")!, "", "", theme);
		const text = painted(bar.get("color")!, background, "", theme);
		const link = painted(menu.get("color")!, background, text, theme);
		return {
			background,
			text,
			hovered: painted(bar.get("search-toggle--hover--background")!, background, text, theme),
			link,
			mark: painted(menu.get("current--color")!, background, link, theme),
		};
	}

	/** The color of the outline in the one rule whose selector and body `rule` matches. */
	function ring(rule: RegExp, background: string, text: string, theme: Theme): string {
		const [, value] = rule.exec(css)!;
		return painted(value!, background, text, theme);
	}

	const atLeast = (least: number, front: string, back: string) => {
		expect(wcagContrast(front, back), `${front} on ${back}`).toBeGreaterThanOrEqual(least);
	};
	const looks = colors.flatMap((color) => themes.map((theme) => [color, theme] as const));

	it.each(looks)(
		"navbar/text-contrast gives the brand and the links at least 4.5:1 on a %s bar in the %s theme",
		(color, theme) => {
			const { background, text, link } = look(color, theme);
			atLeast(TEXT, text, background);
			atLeast(TEXT, link, background);
			// The global preset colors a plain link from these, at rest and under the pointer.
			const [bar] = bodies(".navbar");
			for (const name of ["--link--color", "--link--hover--color"]) {
				const value = new RegExp(`${name}: ([^;]+);`).exec(bar!)?.[1];
				atLeast(TEXT, painted(value ?? `no ${name}`, background, text, theme), background);
			}
		},
	);

	it.each(looks)(
		"navbar/control-contrast gives the current mark, the arrow and a link's focus ring at least 3:1 on a %s bar in the %s theme",
		(color, theme) => {
			const { background, link, mark } = look(color, theme);
			atLeast(GRAPHIC, mark, background);
			// The arrow is drawn in the link's own color.
			expect(css).not.toMatch(/\[data-slot="trigger"\][^{\n]* > svg \{[^}]*\t(?:color|stroke):/);
			atLeast(GRAPHIC, link, background);
			const outline = ring(
				/li a:focus-visible \{\n\toutline: 2px solid ([^;]+);/,
				background,
				link,
				theme,
			);
			atLeast(GRAPHIC, outline, background);
		},
	);

	it.each(looks)(
		"navbar/control-contrast gives the search button's icon and the bar's own focus ring at least 3:1 on a %s bar in the %s theme",
		(color, theme) => {
			const { background, text, hovered } = look(color, theme);
			atLeast(GRAPHIC, text, background);
			atLeast(GRAPHIC, text, hovered);
			const outline = ring(
				/\[data-slot="brand"\] a:focus-visible[^{]* \{\n\toutline: 2px solid ([^;]+);/,
				background,
				text,
				theme,
			);
			atLeast(GRAPHIC, outline, background);
		},
	);
});
