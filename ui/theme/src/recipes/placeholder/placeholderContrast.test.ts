import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useCardRecipe } from "../card/useCardRecipe";
import { usePlaceholderRecipe } from "./usePlaceholderRecipe";

type Slot = Record<string, unknown>;

const THEMES = [
	{ theme: "light", values: colorValues as Slot },
	{ theme: "dark", values: darkModeColorValues as Slot },
] as const;

/** What WCAG 1.4.3 asks for between text and what's behind it. */
const MIN_LABEL = 4.5;
/** Open Components' own floor for the edge, since an empty box has nothing else to show. */
const MIN_EDGE = 3;

/**
 * A placeholder has no color, variant or state, and takes its text color from where it is. So it's
 * measured on the page and on every Card, in both themes, as people see it: over the lines of the
 * pattern and between them, with the recipe's opacity, if it has one, applied to all of it.
 */
describe("placeholder contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const placeholder = usePlaceholderRecipe(s);
	const card = useCardRecipe(s);

	function resolve(value: unknown, theme: Slot): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${String(value.name)}`, theme);
		}
		const token = String(value);
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const own = name.startsWith("color.") ? theme[name.slice("color.".length)] : undefined;
		const found = own ?? s.root.variables.find((v) => v.name === name)?.value;
		if (found === undefined) {
			throw new Error(`Unknown token ${token}`);
		}
		return resolve(found, theme);
	}

	/** `color` over `behind`, at a strength from 0 to 1. */
	const over = (behind: string, color: string, strength: number) =>
		formatHex(interpolate([behind, color], "rgb")(strength));

	/** What the recipe sets in a theme, where `&:dark` adds to the base. */
	function look(theme: string): Slot {
		const base = placeholder.base as Slot;
		return theme === "dark" ? { ...base, ...(base["&:dark"] as Slot) } : base;
	}

	/** A background with a line of the pattern on it. */
	function hatched(background: string, image: unknown): string {
		const line = /rgba\((\d+), \d+, \d+, ([\d.]+)\)/.exec(String(image));
		if (!line) {
			throw new Error(`No line in ${String(image)}`);
		}
		return over(background, line[1] === "0" ? "#000000" : "#ffffff", Number(line[2]));
	}

	const cases = THEMES.flatMap(({ theme, values }) => [
		{
			place: `the ${theme} page`,
			theme,
			values,
			text: "@color.text" as unknown,
			background: "@color.background" as unknown,
		},
		...card.compoundVariants!.map(({ match, css }) => {
			const surface = (theme === "dark" ? (css as Slot)["&:dark"] : css) as Slot;
			return {
				place: `a ${match.color} ${match.variant} Card in the ${theme} theme`,
				theme,
				values,
				text: surface.color,
				background: surface.background,
			};
		}),
	]);

	it("covers the page and the nine Cards, in both themes", () => {
		expect(cases).toHaveLength(20);
	});

	it.each(cases)("placeholder/contrast gives the label 4.5:1 on $place", (entry) => {
		const { theme, values } = entry;
		const { opacity = "1", backgroundImage } = look(theme);
		const background = resolve(entry.background, values);
		const label = over(background, resolve(entry.text, values), Number(opacity));
		const line = over(background, hatched(background, backgroundImage), Number(opacity));

		expect(wcagContrast(label, background), "between the lines").toBeGreaterThanOrEqual(MIN_LABEL);
		expect(wcagContrast(label, line), "on a line").toBeGreaterThanOrEqual(MIN_LABEL);
	});

	it.each(cases)("placeholder/edge-contrast gives the edge 3:1 on $place", (entry) => {
		const { opacity = "1", borderColor } = look(entry.theme);
		const background = resolve(entry.background, entry.values);
		const edge = over(background, resolve(borderColor, entry.values), Number(opacity));

		expect(wcagContrast(edge, background)).toBeGreaterThanOrEqual(MIN_EDGE);
	});

	it.each(THEMES)(
		"placeholder/print gives the label 4.5:1 and the edge 3:1 from a $theme page, with or without backgrounds",
		({ theme, values }) => {
			const printed = s.root.children
				.filter(
					(child): child is Selector => child.type === "selector" && child.query === ".placeholder",
				)
				.flatMap((rule) => rule.children)
				.find((child) => child.type === "at-rule" && child.rule === "print");
			const { color, backgroundColor } = (printed as AtRule).declarations as Slot;
			const label = resolve(color, values);
			const edge = resolve(look(theme).borderColor, values);

			for (const behind of ["#ffffff", resolve(backgroundColor, values)]) {
				expect(wcagContrast(label, behind), "label").toBeGreaterThanOrEqual(MIN_LABEL);
				expect(wcagContrast(edge, behind), "edge").toBeGreaterThanOrEqual(MIN_EDGE);
			}
		},
	);
});
