import { styleframe } from "@styleframe/core";
import {
	colorValues,
	darkModeColorValues,
	useDesignTokensPreset,
	useModifiersPreset,
	useUtilitiesPreset,
} from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { wcagContrast } from "culori";

import { selectSurfaces } from "../select/useSelectRecipe";
import { useOtpInputCellRecipe } from "./useOtpInputCellRecipe";
import { useOtpInputRecipe } from "./useOtpInputRecipe";

type Slot = Record<string, unknown>;

/**
 * `otp-input/contrast` and `otp-input/boundary-contrast`: 4.5:1 for the characters against their cell,
 * and 3:1 for the cells' borders at rest, on hover, invalid and read-only, a group's dash and the
 * focus ring (WCAG 1.4.3, 1.4.11). Each color and variant is checked in both themes. A clear fill
 * shows the page, so it's checked against both page backgrounds: those of its theme for `neutral`, and
 * the light or dark ones that `light` and `dark` are documented for.
 *
 * A disabled field is left out, since WCAG exempts what can't be used from both criteria.
 */
describe("useOtpInputRecipe contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useOtpInputRecipe(s);
	const css = consumeCSS(s.root, s.options);

	const themes = {
		light: colorValues as Record<string, string>,
		dark: darkModeColorValues as Record<string, string>,
	};
	type Theme = keyof typeof themes;

	function resolve(token: string, theme: Theme): string {
		const name = token.slice("@color.".length);
		const value =
			themes[theme][name] ?? s.root.variables.find((v) => v.name === `color.${name}`)?.value;
		if (typeof value !== "string") {
			throw new Error(`Unknown token ${token}`);
		}
		return value.startsWith("@") ? resolve(value, theme) : value;
	}

	const pages = (theme: Theme) => [themes[theme].background!, themes[theme].surface!];
	/** The pages a color sits on: its own theme's for `light` and `dark`, in either theme. */
	const pagesOf = (color: string, theme: Theme) =>
		pages(color === "light" || color === "dark" ? color : theme);

	/** The cell's own fills, since `useOtpInputRecipe` only draws its border and its text. */
	const cells = useOtpInputCellRecipe(s).compoundVariants!;

	const cases = selectSurfaces().flatMap((surface) => {
		const cell = cells.find(
			(cv) => cv.match.color === surface.color && cv.match.variant === surface.variant,
		)!.css as Slot;
		return (["light", "dark"] as const).map((theme) => {
			const fill = (theme === "dark" ? (cell["&:dark"] as Slot) : cell).background as string;
			return {
				name: `${surface.color} ${surface.variant} in the ${theme} theme`,
				theme,
				look: surface[theme],
				selector: `.otp-input.-color-${surface.color}.-variant-${surface.variant}`,
				pages: pagesOf(surface.color, theme),
				fills: fill === "transparent" ? pagesOf(surface.color, theme) : [resolve(fill, theme)],
			};
		});
	});

	it("covers the nine colors and variants in both themes", () => {
		expect(cases).toHaveLength(18);
		expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		expect(Object.keys(recipe.variants!.variant)).toEqual(["default", "soft", "ghost"]);
	});

	/** The rule with this selector, which has to be there, since the checks below measure what it draws. */
	const rule = (selector: string) => {
		const start = css.indexOf(`\n${selector} {`);
		expect(start, selector).toBeGreaterThan(-1);
		return css.slice(start, css.indexOf("\n}", start));
	};
	const CONTROL = '[data-slot="control"]';
	const CELL = '.otp-cell[data-slot="cell"]';

	const DARK = ':is(.dark-theme, [data-theme="dark"]) ';
	const asVariable = (token: string) => `var(--${token.slice(1).replaceAll(".", "--")})`;

	it.each(cases)("draws the surface it checks on $name", ({ theme, look, selector }) => {
		const surface = `:where(${theme === "dark" ? DARK : ""}${selector})`;
		const block = rule(surface);
		expect(block).toContain(`--otp-input--color: ${asVariable(look.color)};`);
		expect(block).toContain(`--otp-input--cell--border-color: ${asVariable(look.border)};`);
		expect(rule(`${surface}:hover:not(:has(${CONTROL}:is(:disabled, [readonly])))`)).toContain(
			`--otp-input--cell--border-color: ${asVariable(look.hover)};`,
		);
	});

	it.each(cases)(
		"otp-input/contrast gives the characters 4.5:1 on $name",
		({ theme, look, fills }) => {
			for (const fill of fills) {
				expect(wcagContrast(resolve(look.color, theme), fill), fill).toBeGreaterThanOrEqual(4.5);
			}
		},
	);

	// Read-only only dashes the border, and a group's dash takes the border's color, so both have the
	// contrast of the border at rest.
	it("draws the read-only border and the dash in the border's color", () => {
		const border = "var(--otp-input--cell--border-color)";
		expect(rule(`.otp-input ${CELL}`)).toContain(`border-color: ${border};`);
		expect(rule(`.otp-input.-variant-ghost ${CELL}`)).toContain(`border-bottom-color: ${border};`);

		const readonly = rule(`.otp-input:has(${CONTROL}[readonly]) ${CELL}`);
		expect(readonly).toContain("border-style: dashed;");
		expect(readonly).not.toContain("color");

		expect(rule(":where(.otp-input)")).toContain(`--otp-input--dash--color: ${border};`);
		expect(rule(".otp-input [data-group-end]::after")).toContain(
			"border-top: 2px solid var(--otp-input--dash--color);",
		);
	});

	it("draws the invalid border and the focus ring in the colors it checks", () => {
		expect(rule(`.otp-input:has(${CONTROL}[aria-invalid="true"])`)).toContain(
			`--otp-input--cell--border-color: ${asVariable("@color.error")};`,
		);
		expect(rule(`.otp-input:has(${CONTROL}:focus-visible)`)).toContain(
			`outline: 2px solid ${asVariable("@color.focus")};`,
		);
	});

	it.each(cases)(
		"otp-input/boundary-contrast gives the border, read-only or not, and the dash 3:1 on $name",
		({ theme, look, pages: around, fills }) => {
			for (const token of [look.border, look.hover]) {
				for (const neighbour of [...around, ...fills]) {
					const contrast = wcagContrast(resolve(token, theme), neighbour);
					expect(contrast, `${token} against ${neighbour}`).toBeGreaterThanOrEqual(3);
				}
			}
		},
	);

	it.each(cases)(
		"otp-input/boundary-contrast gives the invalid border 3:1 on $name",
		({ theme, pages: around, fills }) => {
			for (const neighbour of [...around, ...fills]) {
				const contrast = wcagContrast(resolve("@color.error", theme), neighbour);
				expect(contrast, neighbour).toBeGreaterThanOrEqual(3);
			}
		},
	);

	it.each(["light", "dark"] as const)(
		"otp-input/boundary-contrast gives the focus ring 3:1 against the %s page",
		(theme) => {
			for (const page of pages(theme)) {
				expect(wcagContrast(resolve("@color.focus", theme), page), page).toBeGreaterThanOrEqual(3);
			}
		},
	);
});
