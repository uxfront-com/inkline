import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useBadgeRecipe } from "./useBadgeRecipe";

type Declarations = Record<string, unknown>;
type Theme = "light" | "dark";

/** The least contrast WCAG 1.4.3 allows between text this small and its background. */
const MIN_CONTRAST = 4.5;

/**
 * The pairs under 4.5:1, each with its lowest ratio. `light` and `dark` keep
 * their look in both themes, so an outline of theirs, which has no fill, needs
 * the opposite surface behind it.
 */
const GAPS: Record<string, number> = {
	"light outline in light": 1.05,
	"dark outline in dark": 1,
};

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and its background. Every color and
 * variant pair is measured in the light and dark themes. A pair with a fill is
 * measured on it, and an outline, which has none, on the page's background and
 * its surface. The leading icon takes the text's color, so this covers it too.
 */
describe("useBadgeRecipe contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useBadgeRecipe(s);
	const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

	/** The color a `@color.…` reference has in a theme. */
	function resolve(reference: string, theme: Theme): string {
		const name = reference.slice(1);
		const variable =
			(theme === "dark" && darkTheme?.variables.find((v) => v.name === name)) ||
			s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${reference}`);
		}
		const value = variable.value as unknown;
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, theme);
		}
		return String(value);
	}

	/** The recipe's own value for a `--badge--…` token: the fallback of its `var()`. */
	function fallback(value: unknown): string {
		const reference = /^var\(--badge--[a-z-]+, (@color\.[a-z0-9-]+)\)$/.exec(String(value))?.[1];
		if (!reference) {
			throw new Error(`Not a badge token with a color: ${String(value)}`);
		}
		return reference;
	}

	const pages: Record<Theme, Array<string>> = {
		light: [colorValues.background, colorValues.surface],
		dark: [darkModeColorValues.background, darkModeColorValues.surface],
	};

	const pairs = recipe.compoundVariants!.flatMap(({ match, css }) =>
		(["light", "dark"] as const).map((theme) => {
			const rules = css as Declarations;
			const dark = theme === "dark" ? (rules["&:dark"] as Declarations) : undefined;
			const { background, color } = { ...rules, ...dark };
			const text = resolve(fallback(color), theme);
			const behind = background ? [resolve(fallback(background), theme)] : pages[theme];
			return {
				name: `${match.color} ${match.variant} in ${theme}`,
				ratio: Math.min(...behind.map((surface) => wcagContrast(text, surface))),
			};
		}),
	);

	it("badge/contrast covers the nine colors × four variants in two themes", () => {
		expect(new Set(pairs.map(({ name }) => name)).size).toBe(72);
		expect(pairs).toHaveLength(72);
	});

	it.each(pairs.filter(({ name }) => !(name in GAPS)))(
		"badge/contrast keeps $name at 4.5:1",
		({ ratio }) => {
			expect(ratio).toBeGreaterThanOrEqual(MIN_CONTRAST);
		},
	);

	it.each(Object.entries(GAPS))("badge/contrast knows %s is a gap, at %s:1", (name, known) => {
		expect(pairs.find((pair) => pair.name === name)?.ratio).toBeCloseTo(known, 2);
	});
});
