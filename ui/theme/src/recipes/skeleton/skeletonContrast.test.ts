import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useCardRecipe } from "../card/useCardRecipe";
import { useSkeletonRecipe } from "./useSkeletonRecipe";

/** Open Components' own floor for a skeleton at rest, since WCAG gives none. */
const MIN_CONTRAST = 1.4;
/** What WCAG 1.4.11 asks for between a graphic and what's next to it. */
const MIN_MORE_CONTRAST = 3;

type Themed = { background: string; "&:dark"?: { background?: string } };

/**
 * A skeleton sits on the page or on a card, so its fill is checked against both, in the light theme
 * and the dark one. Each color is read from the recipes, so a new shade in either is measured here.
 */
describe("skeleton contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useUtilitiesPreset(s);
	useModifiersPreset(s);
	const skeleton = useSkeletonRecipe(s);
	const card = useCardRecipe(s);
	const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

	function resolve(token: string, dark: boolean): string {
		const name = token.slice(1);
		const variable =
			(dark && darkTheme?.variables.find((v) => v.name === name)) ||
			s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		const value = variable.value as unknown;
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, dark);
		}
		return String(value);
	}

	const background = (css: Themed, dark: boolean) =>
		(dark && css["&:dark"]?.background) || css.background;

	/** The background the skeleton has under a modifier, like `&:dark`, or at rest without one. */
	const fill = (modifier?: string) => {
		const base = skeleton.base as Record<string, unknown>;
		return ((modifier ? base[modifier] : base) as Themed).background;
	};

	const surfaces = [
		{ surface: "the page", css: { background: "@color.background" } },
		...card.compoundVariants!.map(({ match, css }) => ({
			surface: `a ${match.color} ${match.variant} card`,
			css: css as Themed,
		})),
	];
	const cases = surfaces.flatMap(({ surface, css }) =>
		[false, true].map((dark) => ({
			surface,
			theme: dark ? "dark" : "light",
			dark,
			behind: background(css, dark),
		})),
	);

	it("covers the page and the nine cards in both themes", () => {
		expect(cases).toHaveLength(20);
	});

	it.each(cases)(
		"skeleton/visible-fill gives 1.4:1 on $surface in the $theme theme",
		({ dark, behind }) => {
			const color = resolve(fill(dark ? "&:dark" : undefined), dark);
			expect(wcagContrast(color, resolve(behind, dark))).toBeGreaterThanOrEqual(MIN_CONTRAST);
		},
	);

	it.each(cases)(
		"skeleton/more-contrast gives 3:1 on $surface in the $theme theme, with more contrast",
		({ dark, behind }) => {
			const color = resolve(fill(dark ? "&:dark:contrast-more" : "&:contrast-more"), dark);
			expect(wcagContrast(color, resolve(behind, dark))).toBeGreaterThanOrEqual(MIN_MORE_CONTRAST);
		},
	);
});
