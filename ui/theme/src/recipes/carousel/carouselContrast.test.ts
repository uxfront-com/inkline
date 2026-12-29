import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { wcagContrast } from "culori";

import { carouselColors } from "./carouselLook";
import { useCarouselRecipe } from "./useCarouselRecipe";

type Theme = Record<string, unknown>;

const MIN_TEXT = 4.5;
const MIN_GRAPHIC = 3;

/**
 * WCAG 1.4.3 asks for 4.5:1 between the count and its background, and 1.4.11 for 3:1 between a
 * button's icon, its border or a focus ring and what's around it. So this measures them in the CSS
 * `useCarouselRecipe` writes, for each color in both themes, with the icons at rest, on hover and
 * pressed.
 *
 * The Carousel paints nothing under its parts, so each color is measured on the surfaces it's for:
 * light ones for `light`, dark ones for `dark`, and the page's own for `neutral`.
 */
describe("carousel contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useCarouselRecipe(s);
	const css = consumeCSS(s.root, s.options);

	function resolve(value: unknown, theme: Theme): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, theme);
		}
		const token = String(value);
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const themed = name.startsWith("color.") ? theme[name.slice("color.".length)] : undefined;
		if (themed !== undefined) {
			return resolve(themed, theme);
		}
		const variable = s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		return resolve(variable.value, theme);
	}

	/** The rule at `selector`, up to its closing brace. */
	function rule(selector: string): string {
		const start = css.indexOf(`\n${selector} {`);
		if (start === -1) {
			throw new Error(`No rule for ${selector}`);
		}
		return css.slice(start, css.indexOf("\n}", start));
	}

	/** The `--carousel--` tokens the rule at `selector` sets, by their CSS names. */
	function setBy(selector: string): Record<string, string> {
		return Object.fromEntries(
			[...rule(selector).matchAll(/--carousel--([a-z-]+): ([^;]+);/g)].map(
				([, name = "", value = ""]) => [name, value] as const,
			),
		);
	}

	/** A color a token holds, as a token of the theme's. */
	function themeColor(value: string | undefined): string {
		const name = /^var\(--(.+)\)$/.exec(value ?? "")?.[1]?.replace("--", ".");
		return name ? `@${name}` : (value ?? "");
	}

	const DARK = ':is(.dark-theme, [data-theme="dark"]) ';

	const cases = carouselColors.flatMap((color) =>
		(["light", "dark"] as const).map((theme) => {
			const values = (theme === "light" ? colorValues : darkModeColorValues) as Theme;
			const surfaces = {
				neutral: [values.background, values.surface],
				light: ["@color.white", "@color.gray-50"],
				dark: ["@color.gray-900", "@color.gray-950"],
			}[color];
			const tokens = setBy(`:where(${theme === "dark" ? DARK : ""}.carousel.-color-${color})`);
			const read = (name: string) => resolve(themeColor(tokens[name]), values);
			return {
				name: `${color} in the ${theme} theme`,
				surfaces: surfaces.map((surface) => resolve(surface, values)),
				count: read("count--color"),
				icon: read("control--color"),
				border: read("control--border-color"),
				hover: read("control--hover--background"),
				active: read("control--active--background"),
				ring: resolve("@color.focus", values),
			};
		}),
	);

	it("covers 3 colors × 2 themes", () => {
		expect(cases).toHaveLength(6);
	});

	it.each(cases)("carousel/contrast gives $name a count of at least 4.5:1", (entry) => {
		for (const surface of entry.surfaces) {
			expect(wcagContrast(entry.count, surface), `on ${surface}`).toBeGreaterThanOrEqual(MIN_TEXT);
		}
	});

	it.each(cases)(
		"carousel/control-contrast gives $name icons of at least 3:1, on hover and pressed too",
		(entry) => {
			for (const background of [...entry.surfaces, entry.hover, entry.active]) {
				expect(
					wcagContrast(entry.icon, background),
					`the icon on ${background}`,
				).toBeGreaterThanOrEqual(MIN_GRAPHIC);
			}
			for (const surface of entry.surfaces) {
				expect(
					wcagContrast(entry.border, surface),
					`the border on ${surface}`,
				).toBeGreaterThanOrEqual(MIN_GRAPHIC);
			}
		},
	);

	it.each(cases)("carousel/focus-visible gives $name rings of at least 3:1", (entry) => {
		for (const surface of entry.surfaces) {
			expect(wcagContrast(entry.ring, surface), `on ${surface}`).toBeGreaterThanOrEqual(
				MIN_GRAPHIC,
			);
		}
	});

	it("paints each part with the token that's measured", () => {
		const controls = '.carousel > [data-slot="header"] > [data-slot="controls"]';
		const ring = "outline: 2px solid var(--color--focus)";
		expect(rule(`${controls} > [data-slot="count"]`)).toContain(
			"color: var(--carousel--count--color)",
		);
		expect(rule(`${controls} > button`)).toContain("\tcolor: var(--carousel--control--color)");
		expect(rule(`${controls} > button`)).toContain(
			"border: 1px solid var(--carousel--control--border-color)",
		);
		expect(rule(`${controls} > button:not([aria-disabled="true"]):hover`)).toContain(
			"background-color: var(--carousel--control--hover--background)",
		);
		expect(rule(`${controls} > button:not([aria-disabled="true"]):active`)).toContain(
			"background-color: var(--carousel--control--active--background)",
		);
		// The ring keeps its contrast at an end, where the button is faded.
		expect(rule(`${controls} > button:focus-visible`)).toContain(ring);
		expect(rule(`${controls} > button:focus-visible`)).toContain("opacity: 1");
		expect(rule('.carousel > [data-slot="list"]:focus-visible')).toContain(ring);
	});
});
