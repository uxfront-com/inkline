import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { wcagContrast } from "culori";

import { splitterColors } from "./splitterLook";
import { useSplitterRecipe } from "./useSplitterRecipe";

type Theme = Record<string, unknown>;

const MIN_GRAPHIC = 3;

/**
 * WCAG 1.4.11 asks for 3:1 between the handle's grip, a button's icon and border, or the focus ring and
 * what's around it. So this measures them in the CSS `useSplitterRecipe` writes, for each color in both
 * themes, at rest, on hover and while the handle is dragged. The Splitter has no text of its own.
 *
 * It paints nothing under its panels, so each color is measured on the surfaces it's for: light ones for
 * `light`, dark ones for `dark`, and the page's own for `neutral`.
 */
describe("splitter contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useSplitterRecipe(s);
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

	/** The `--splitter--` tokens the rule at `selector` sets, by their CSS names. */
	function setBy(selector: string): Record<string, string> {
		return Object.fromEntries(
			[...rule(selector).matchAll(/--splitter--([a-z-]+): ([^;]+);/g)].map(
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

	const cases = splitterColors.flatMap((color) =>
		(["light", "dark"] as const).map((theme) => {
			const values = (theme === "light" ? colorValues : darkModeColorValues) as Theme;
			const surfaces = {
				neutral: [values.background, values.surface],
				light: ["@color.white", "@color.gray-50"],
				dark: ["@color.gray-900", "@color.gray-950"],
			}[color];
			const tokens = setBy(`:where(${theme === "dark" ? DARK : ""}.splitter.-color-${color})`);
			const read = (name: string) => resolve(themeColor(tokens[name]), values);
			return {
				name: `${color} in the ${theme} theme`,
				surfaces: surfaces.map((surface) => resolve(surface, values)),
				grip: read("grip--color"),
				gripHover: read("grip--hover--color"),
				icon: read("button--color"),
				border: read("button--border-color"),
				button: read("button--background"),
				buttonHover: read("button--hover--background"),
				ring: resolve("@color.focus", values),
			};
		}),
	);

	it("covers 3 colors × 2 themes", () => {
		expect(cases).toHaveLength(6);
	});

	it.each(cases)(
		"splitter/handle-contrast gives $name a grip of at least 3:1, on hover and dragged too",
		(entry) => {
			for (const surface of entry.surfaces) {
				for (const grip of [entry.grip, entry.gripHover]) {
					expect(wcagContrast(grip, surface), `${grip} on ${surface}`).toBeGreaterThanOrEqual(
						MIN_GRAPHIC,
					);
				}
			}
		},
	);

	it.each(cases)(
		"splitter/handle-contrast gives $name buttons with icons and borders of at least 3:1",
		(entry) => {
			for (const background of [entry.button, entry.buttonHover]) {
				expect(
					wcagContrast(entry.icon, background),
					`the icon on ${background}`,
				).toBeGreaterThanOrEqual(MIN_GRAPHIC);
			}
			for (const background of [...entry.surfaces, entry.button]) {
				expect(
					wcagContrast(entry.border, background),
					`the border on ${background}`,
				).toBeGreaterThanOrEqual(MIN_GRAPHIC);
			}
		},
	);

	it.each(cases)("splitter/focus-visible gives $name a ring of at least 3:1", (entry) => {
		for (const surface of entry.surfaces) {
			expect(wcagContrast(entry.ring, surface), `on ${surface}`).toBeGreaterThanOrEqual(
				MIN_GRAPHIC,
			);
		}
	});

	it("paints each part with the token that's measured", () => {
		const handle = '.splitter > [data-slot="panels"] > [data-slot="handle"]';
		expect(rule(`${handle} > [data-slot="grip"]::before`)).toContain(
			"background: var(--splitter--grip--color)",
		);
		for (const state of [":hover", ":active"]) {
			expect(rule(`${handle}${state} > [data-slot="grip"]::before`)).toContain(
				"background: var(--splitter--grip--hover--color)",
			);
		}
		expect(rule(`${handle} > button`)).toContain("\tcolor: var(--splitter--button--color)");
		expect(rule(`${handle} > button::before`)).toContain(
			"border: 1px solid var(--splitter--button--border-color)",
		);
		expect(rule(`${handle} > button::before`)).toContain(
			"background: var(--splitter--button--background)",
		);
		expect(rule(`${handle} > button:not([aria-disabled="true"]):hover::before`)).toContain(
			"background: var(--splitter--button--hover--background)",
		);
		expect(
			rule(`${handle} > [data-slot="control"]:focus-visible + [data-slot="grip"]::after`),
		).toContain("outline: 2px solid var(--color--focus)");
	});
});
