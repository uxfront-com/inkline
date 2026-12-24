import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, oklch, rgb, wcagContrast } from "culori";

import { fieldSurfaceCompoundVariants } from "../input/createFieldRecipe";
import { datePickerColors } from "./datePickerLook";
import { useDatePickerRecipe } from "./useDatePickerRecipe";

type Slot = Record<string, unknown>;

/**
 * The Date Picker's page asks for 4.5:1 for its text and 3:1 for the border, the button's icon and the
 * focus ring (WCAG 1.4.3, 1.4.11). Every color × variant of the field is measured in both themes, at
 * rest and with an error, and so is what the field recipe leaves to `useDatePickerRecipe`. A
 * transparent fill shows the page, so it's measured on the two page backgrounds of its color.
 */
describe("Date Picker contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);

	const themes = {
		light: colorValues as Record<string, string>,
		dark: darkModeColorValues as Record<string, string>,
	};
	type Theme = keyof typeof themes;

	function resolve(token: string, theme: Theme): string {
		const name = token.slice("@color.".length);
		const themed = themes[theme][name];
		if (themed) {
			return themed.startsWith("@") ? resolve(themed, theme) : themed;
		}
		const value = s.root.variables.find((v) => v.name === `color.${name}`)?.value;
		if (typeof value !== "string") {
			throw new Error(`${token} isn't a plain color`);
		}
		return value;
	}
	const pages = (theme: Theme) => [themes[theme].background!, themes[theme].surface!];
	// `light` and `dark` keep one look in both themes, so each sits on the page it's made for.
	const pagesFor = (color: string, theme: Theme) =>
		color === "light" || color === "dark" ? pages(color) : pages(theme);

	/** `currentColor` at `share`, as `color-mix(in srgb, …)` paints it over `fill`. */
	function mixed(text: string, share: number, fill: string) {
		const srgb = (color: string) => {
			const { l, c, h } = oklch(color);
			return rgb({ mode: "oklch", l, c, h: h || 0 })!;
		};
		const [fg, bg] = [srgb(text), srgb(fill)];
		const channel = (key: "r" | "g" | "b") =>
			Math.min(1, Math.max(0, share * fg[key] + (1 - share) * bg[key]));
		return formatHex({ mode: "rgb", r: channel("r"), g: channel("g"), b: channel("b") });
	}
	/** A color the recipe draws in the field: a token, or a share of the field's text color. */
	function drawn(color: string, text: string, theme: Theme, fill: string) {
		if (color.startsWith("@color.")) {
			return resolve(color, theme);
		}
		const share = /currentColor (\d+)%/.exec(color)?.[1];
		if (!share) {
			throw new Error(`Can't read ${color}`);
		}
		return mixed(text, Number(share) / 100, fill);
	}

	const surfaces = fieldSurfaceCompoundVariants();
	const error = (surfaces.find(({ match }) => match.invalid === "true")!.css as Slot)
		.borderColor as string;
	const cases = surfaces
		.filter(({ match }) => match.color && match.variant)
		.flatMap(({ match, css }) =>
			(["light", "dark"] as const).map((theme) => {
				const rest = css as Slot;
				const slot = theme === "light" ? rest : { ...rest, ...(rest["&:dark"] as Slot) };
				const hover = rest[
					theme === "light" ? "&:hover-capable:hover" : "&:dark:hover-capable:hover"
				] as Slot;
				const color = match.color as string;
				return {
					name: `${color} ${match.variant} in the ${theme} theme`,
					theme,
					text: resolve(slot.color as string, theme),
					around: pagesFor(color, theme),
					fills:
						slot.background === "transparent"
							? pagesFor(color, theme)
							: [resolve(slot.background as string, theme)],
					borders: [slot, hover]
						.flatMap(({ borderColor, borderBottomColor }) => [borderColor, borderBottomColor])
						.filter(
							(value): value is string => typeof value === "string" && value.startsWith("@color."),
						)
						.map((token) => resolve(token, theme)),
				};
			}),
		);

	it("covers the 3 colors × 3 variants in both themes", () => {
		expect(cases).toHaveLength(18);
	});

	describe.each(cases)("$name", ({ theme, text, around, fills, borders }) => {
		it("date-picker/contrast gives the typed date and a range's labels 4.5:1", () => {
			for (const fill of fills) {
				expect(wcagContrast(text, fill)).toBeGreaterThanOrEqual(4.5);
				expect(
					wcagContrast(drawn(datePickerColors.muted, text, theme, fill), fill),
				).toBeGreaterThanOrEqual(4.5);
			}
		});

		it("date-picker/boundary-contrast gives the icon 3:1, at rest and on hover", () => {
			for (const fill of fills) {
				const hovered = drawn(datePickerColors.hover, text, theme, fill);
				for (const behind of [fill, hovered]) {
					expect(
						wcagContrast(drawn(datePickerColors.muted, text, theme, behind), behind),
					).toBeGreaterThanOrEqual(3);
				}
			}
		});

		it("date-picker/boundary-contrast gives the border 3:1, with an error too", () => {
			expect(borders.length).toBeGreaterThan(0);
			for (const border of [...borders, resolve(error, theme)]) {
				for (const beside of [...around, ...fills]) {
					expect(wcagContrast(border, beside), `${border} on ${beside}`).toBeGreaterThanOrEqual(3);
				}
			}
		});

		it("date-picker/focus-visible gives the ring 3:1 on the page and in the field", () => {
			for (const beside of [...around, ...fills]) {
				expect(wcagContrast(resolve("@color.focus", theme), beside), beside).toBeGreaterThanOrEqual(
					3,
				);
			}
		});
	});

	it.each(["light", "dark"] as const)(
		"date-picker/contrast gives the line and an error 4.5:1 on the %s page",
		(theme) => {
			const red = theme === "light" ? datePickerColors.error : datePickerColors.errorDark;
			for (const page of pages(theme)) {
				for (const token of [datePickerColors.message, red]) {
					expect(wcagContrast(resolve(token, theme), page), token).toBeGreaterThanOrEqual(4.5);
				}
			}
		},
	);

	it("measures the colors the recipe draws", () => {
		const full = styleframe();
		useDesignTokensPreset(full);
		useModifiersPreset(full);
		useUtilitiesPreset(full);
		useDatePickerRecipe(full);
		const css = consumeCSS(full.root, full.options);
		expect(css).toContain(`--date-picker--icon--color: ${datePickerColors.muted};`);
		expect(css).toContain(`--date-picker--toggle--hover--background: ${datePickerColors.hover};`);
		expect(css).toContain("--date-picker--message--color: var(--color--text-weak);");
	});
});
