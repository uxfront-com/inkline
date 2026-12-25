import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, oklch, rgb, wcagContrast } from "culori";

import { fieldSurfaceCompoundVariants } from "../input/createFieldRecipe";
import { usePopoverRecipe } from "../popover";
import { colorPickerColors, THUMB_RINGS, thumbShadow } from "./colorPickerLook";
import { useColorPickerFieldRecipe } from "./useColorPickerFieldRecipe";

type Slot = Record<string, unknown>;

/**
 * The Color Picker's page asks for 4.5:1 for its text and 3:1 for the border, the edges around each
 * color, the eyedropper's icon, the focus ring and the thumbs (WCAG 1.4.3, 1.4.11). Every color ×
 * variant of the field is measured in both themes, and so is what the field recipe leaves to
 * `useColorPickerFieldRecipe`. A transparent fill shows the page, so it's measured on the two page
 * backgrounds of its color.
 */
describe("Color Picker contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);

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

	/** A share of the text's color, as `color-mix(in srgb, currentColor …)` paints it over `fill`. */
	function drawn(color: string, text: string, fill: string) {
		const share = Number(/currentColor (\d+)%/.exec(color)?.[1]) / 100;
		if (!share) {
			throw new Error(`Can't read ${color}`);
		}
		const srgb = (value: string) => {
			const { l, c, h } = oklch(value);
			return rgb({ mode: "oklch", l, c, h: h || 0 })!;
		};
		const [fg, bg] = [srgb(text), srgb(fill)];
		const channel = (key: "r" | "g" | "b") =>
			Math.min(1, Math.max(0, share * fg[key] + (1 - share) * bg[key]));
		return formatHex({ mode: "rgb", r: channel("r"), g: channel("g"), b: channel("b") });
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
					borders: [slot.borderColor, slot.borderBottomColor]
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
		it("color-picker/contrast gives the typed color 4.5:1", () => {
			for (const fill of fills) {
				expect(wcagContrast(text, fill)).toBeGreaterThanOrEqual(4.5);
			}
		});

		it("color-picker/boundary-contrast gives the edge around a color 3:1, at rest and on hover", () => {
			for (const fill of fills) {
				for (const behind of [fill, drawn(colorPickerColors.hover, text, fill)]) {
					expect(
						wcagContrast(drawn(colorPickerColors.edge, text, behind), behind),
					).toBeGreaterThanOrEqual(3);
				}
			}
		});

		it("color-picker/boundary-contrast gives the border 3:1, with an error too", () => {
			expect(borders.length).toBeGreaterThan(0);
			for (const border of [...borders, resolve(error, theme)]) {
				for (const beside of [...around, ...fills]) {
					expect(wcagContrast(border, beside), `${border} on ${beside}`).toBeGreaterThanOrEqual(3);
				}
			}
		});

		it("color-picker/focus-visible gives the ring 3:1 on the page and in the field", () => {
			for (const beside of [...around, ...fills]) {
				expect(wcagContrast(resolve("@color.focus", theme), beside), beside).toBeGreaterThanOrEqual(
					3,
				);
			}
		});
	});

	describe.each(["light", "dark"] as const)("on the %s page", (theme) => {
		it("color-picker/contrast gives the line and an error 4.5:1", () => {
			const red = theme === "light" ? colorPickerColors.error : colorPickerColors.errorDark;
			for (const page of pages(theme)) {
				for (const token of [colorPickerColors.message, red]) {
					expect(wcagContrast(resolve(token, theme), page), token).toBeGreaterThanOrEqual(4.5);
				}
			}
		});

		// The panel is on the page with `inline`, or else in the Popover, which has a text color of its own.
		it("color-picker/boundary-contrast gives the panel's edges and icon 3:1", () => {
			const popup = usePopoverRecipe(s).compoundVariants!.find(
				({ match }) => match.color === "neutral" && match.variant === "solid",
			)!.css as Slot;
			const slot = theme === "light" ? popup : { ...popup, ...(popup["&:dark"] as Slot) };
			const spots = [
				...pages(theme).map((page) => [resolve("@color.text", theme), page] as const),
				[resolve(slot.color as string, theme), resolve(slot.background as string, theme)] as const,
			];
			for (const [text, fill] of spots) {
				for (const behind of [fill, drawn(colorPickerColors.hover, text, fill)]) {
					expect(
						wcagContrast(drawn(colorPickerColors.edge, text, behind), behind),
					).toBeGreaterThanOrEqual(3);
				}
				expect(wcagContrast(resolve("@color.focus", theme), fill)).toBeGreaterThanOrEqual(3);
			}
		});
	});

	it("color-picker/thumb-contrast gives one of the thumb's rings 3:1 on every color", () => {
		let lowest = 21;
		for (let r = 0; r <= 1; r += 0.05) {
			for (let g = 0; g <= 1; g += 0.05) {
				for (let b = 0; b <= 1; b += 0.05) {
					const under = formatHex({ mode: "rgb", r, g, b });
					lowest = Math.min(
						lowest,
						Math.max(...THUMB_RINGS.map((ring) => wcagContrast(ring, under))),
					);
				}
			}
		}
		expect(lowest).toBeGreaterThanOrEqual(3);
		// The two rings are on each other, so the edge between them shows too.
		expect(wcagContrast(...THUMB_RINGS)).toBeGreaterThanOrEqual(3);
	});

	it("measures the colors the recipe draws", () => {
		useColorPickerFieldRecipe(s);
		const css = consumeCSS(s.root, s.options);
		expect(css).toContain(`--color-picker--edge--color: ${colorPickerColors.edge};`);
		expect(css).toContain(`--color-picker--hover--background: ${colorPickerColors.hover};`);
		expect(css).toContain("--color-picker--message--color: var(--color--text-weak);");
		for (const ring of THUMB_RINGS) {
			expect(thumbShadow.rest).toContain(ring);
		}
	});
});
