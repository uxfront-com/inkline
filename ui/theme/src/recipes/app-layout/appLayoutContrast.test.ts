import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useAppLayoutRecipe } from "./useAppLayoutRecipe";

type Theme = "light" | "dark";
const themes = ["light", "dark"] as const;

/** What text needs against its background (WCAG 1.4.3), and what a line and a ring do (1.4.11). */
const TEXT = 4.5;
const GRAPHIC = 3;

/**
 * Reads the frame's colors from the CSS, the way the browser puts them together in each theme, and
 * measures them against the page. The frame paints no background, so the page's shows through it.
 */
describe("app layout contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useAppLayoutRecipe(s);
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

	/** The frame's own tokens, which no theme and no axis changes. */
	const [, body] = /\n:where\(\.app-layout\) \{\n([\s\S]*?)\n\}/.exec(css)!;
	const token = (name: string) =>
		new RegExp(`--app-layout--${name}: ([^;]+);`).exec(body!)?.[1] ?? `no ${name}`;

	/** `value` painted over `background`, with `currentColor` as `text`. */
	function painted(value: string, background: string, text: string, theme: Theme): string {
		const mix = /^color-mix\(in srgb, currentColor ([\d.]+)%, transparent\)$/.exec(value);
		if (mix) {
			return formatHex(interpolate([background, text], "rgb")(Number(mix[1]) / 100));
		}
		const name = /^var\(--(.+)\)$/.exec(value)?.[1];
		if (!name) {
			throw new Error(`Can't tell the color of ${value}`);
		}
		return resolve(name.replaceAll("--", "."), theme);
	}

	const atLeast = (least: number, front: string, back: string) => {
		expect(wcagContrast(front, back), `${front} on ${back}`).toBeGreaterThanOrEqual(least);
	};
	/** What a part can be on: the page, or a surface the app gives the end panel. */
	const grounds = (theme: Theme) => [
		resolve("color.background", theme),
		resolve("color.surface", theme),
	];

	it.each(themes)(
		"app-layout/contrast gives the skip link's text at least 4.5:1 on its background in the %s theme",
		(theme) => {
			const background = painted(token("skip-link--background"), "", "", theme);
			atLeast(TEXT, painted(token("skip-link--color"), background, "", theme), background);
		},
	);

	it.each(themes)(
		"app-layout/contrast gives the skip link's focus ring at least 3:1 on the page in the %s theme",
		(theme) => {
			expect(css).toMatch(
				/\[data-slot="skip-link"\]:focus-visible[^{]* \{\n\toutline: 2px solid var\(--app-layout--focus--color\);\n\toutline-offset: 2px;/,
			);
			const ring = painted(token("focus--color"), "", "", theme);
			for (const ground of grounds(theme)) {
				atLeast(GRAPHIC, ring, ground);
			}
		},
	);

	it.each(themes)(
		"app-layout/contrast gives the ring on a main that scrolls at least 3:1 on the page in the %s theme",
		(theme) => {
			// The ring is inside the region, so the page is on both of its sides.
			expect(css).toMatch(/\[data-slot="main"\]:focus-visible \{\n\toutline-offset: -2px;/);
			const ring = painted(token("focus--color"), "", "", theme);
			for (const ground of grounds(theme)) {
				atLeast(GRAPHIC, ring, ground);
			}
		},
	);

	it.each(themes)(
		"app-layout/edges gives the end panel's line at least 3:1 against both of its sides in the %s theme",
		(theme) => {
			const text = resolve("color.text", theme);
			// The content is on one side and the panel on the other, each on the page or on a surface.
			for (const ground of grounds(theme)) {
				const line = painted(token("aside--border-color"), ground, text, theme);
				for (const side of grounds(theme)) {
					atLeast(GRAPHIC, line, side);
				}
			}
		},
	);
});
