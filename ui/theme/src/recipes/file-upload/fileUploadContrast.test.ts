import { styleframe } from "@styleframe/core";
import type { Recipe } from "@styleframe/core";
import {
	colorValues,
	darkModeColorValues,
	useDesignTokensPreset,
	useModifiersPreset,
	useUtilitiesPreset,
} from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { interpolate, wcagContrast } from "culori";

import { useButtonRecipe } from "../button";
import { useProgressBarRecipe, useProgressRecipe } from "../progress";
import {
	DRAGGING_TINT,
	fileUploadColors,
	fileUploadLook,
	fileUploadSurfaces,
	fileUploadVariants,
} from "./fileUploadLook";
import { useFileUploadRecipe } from "./useFileUploadRecipe";

type Slot = Record<string, unknown>;

/** The Button's color on each area, as `IFileUpload` picks it. */
const CHOOSE_COLORS = { light: "dark", dark: "light", neutral: "neutral" } as const;

/**
 * The File Upload's page asks for 4.5:1 for its words (WCAG 1.4.3), and 3:1 for the area's edge, its
 * icons, the bar and the focus ring (WCAG 1.4.11). The area is measured in every color, variant and
 * theme, at rest, on hover, with files over it and with an error. The message and the rows are on the
 * page, so they're measured on its two backgrounds. WCAG asks nothing of a disabled control, and its
 * list stays at full strength.
 */
describe("File Upload contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const button = useButtonRecipe(s);
	const track = useProgressRecipe(s);
	const bar = useProgressBarRecipe(s);
	useFileUploadRecipe(s);
	const css = consumeCSS(s.root, s.options);

	const themes = {
		light: colorValues as Record<string, string>,
		dark: darkModeColorValues as Record<string, string>,
	};
	type Theme = keyof typeof themes;

	function resolve(token: string, theme: Theme): string {
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice("@color.".length);
		const themed = themes[theme][name];
		if (themed) {
			return resolve(themed, theme);
		}
		const value = s.root.variables.find((v) => v.name === `color.${name}`)?.value;
		if (typeof value !== "string") {
			throw new Error(`${token} isn't a plain color`);
		}
		return value;
	}
	/** `color` at `percent`, as `color-mix(in srgb, …)` paints it over `fill`. */
	const over = (color: string, percent: number, fill: string) =>
		interpolate([fill, color], "rgb")(percent / 100);
	/** `FIELD_MUTED_TEXT`: a share of the text color it's in. */
	const muted = (text: string, fill: string) =>
		over(text, Number(/currentColor (\d+)%/.exec(fileUploadLook.muted)![1]), fill);

	const pages = (theme: Theme) => [themes[theme].background!, themes[theme].surface!];
	// `light` and `dark` keep one look in both themes, so each sits on the page it's made for.
	const pagesFor = (color: string, theme: Theme) =>
		color === "light" || color === "dark" ? pages(color) : pages(theme);

	/** What a recipe draws for those variants, in one theme. */
	function drawn(recipe: Recipe, match: Record<string, string>, theme: Theme): Slot {
		const css = recipe.compoundVariants!.find(
			(one) =>
				Object.keys(one.match).length === Object.keys(match).length &&
				Object.entries(match).every(([axis, value]) => one.match[axis] === value),
		)!.css as Slot;
		return theme === "dark" ? { ...css, ...(css["&:dark"] as Slot) } : css;
	}
	const colorOf = (slot: Slot, name: string, theme: Theme) => resolve(slot[name] as string, theme);

	const cases = fileUploadSurfaces.flatMap(({ color, variant, ...surfaces }) =>
		(["light", "dark"] as const).map((theme) => ({
			name: `${color} ${variant} in the ${theme} theme`,
			color,
			theme,
			around: pagesFor(color, theme),
			fill: resolve(surfaces[theme].background, theme),
			text: resolve(surfaces[theme].text, theme),
			edge: resolve(surfaces[theme].edge, theme),
			hoverEdge: resolve(surfaces[theme].hoverEdge, theme),
			focus: resolve("@color.focus", theme),
		})),
	);

	it("covers the 3 colors × 2 variants in both themes", () => {
		expect(cases).toHaveLength(fileUploadColors.length * fileUploadVariants.length * 2);
		expect(cases).toHaveLength(12);
	});

	describe.each(cases)(
		"$name",
		({ color, theme, around, fill, text, edge, hoverEdge, focus }) => {
			const dragged = over(focus, DRAGGING_TINT, fill);

			it("file-upload/contrast gives the words in the area 4.5:1, with files over it too", () => {
				for (const behind of [fill, dragged]) {
					expect(wcagContrast(muted(text, behind as string), behind)).toBeGreaterThanOrEqual(4.5);
				}
			});

			it("file-upload/contrast gives the button's words 4.5:1, and its edge 3:1", () => {
				const look = drawn(button, { color: CHOOSE_COLORS[color], variant: "outline" }, theme);
				for (const behind of [fill, dragged]) {
					expect(wcagContrast(colorOf(look, "color", theme), behind)).toBeGreaterThanOrEqual(4.5);
					expect(wcagContrast(colorOf(look, "borderColor", theme), behind)).toBeGreaterThanOrEqual(
						3,
					);
				}
			});

			it("file-upload/boundary-contrast gives the edge 3:1, at rest, on hover and with an error", () => {
				for (const line of [edge, hoverEdge, resolve(fileUploadLook.invalid, theme)]) {
					for (const beside of [...around, fill]) {
						expect(wcagContrast(line, beside), `${line} on ${beside}`).toBeGreaterThanOrEqual(3);
					}
				}
			});

			it("file-upload/boundary-contrast gives the edge 3:1 with files over it, and the icon too", () => {
				for (const beside of [...around, dragged]) {
					expect(wcagContrast(focus, beside)).toBeGreaterThanOrEqual(3);
				}
				for (const behind of [fill, dragged]) {
					expect(wcagContrast(muted(text, behind as string), behind)).toBeGreaterThanOrEqual(3);
				}
			});

			it("file-upload/focus-visible gives the ring 3:1 in the area", () => {
				expect(wcagContrast(focus, fill)).toBeGreaterThanOrEqual(3);
			});
		},
	);

	describe.each(["light", "dark"] as const)("the message and the rows in the %s theme", (theme) => {
		it("file-upload/contrast gives a name, a size, a status and an error 4.5:1", () => {
			const { text, size, error, errorDark } = fileUploadLook;
			for (const token of [text, size, theme === "light" ? error : errorDark]) {
				for (const behind of pages(theme)) {
					expect(
						wcagContrast(resolve(token, theme), behind),
						`${token} on ${behind}`,
					).toBeGreaterThanOrEqual(4.5);
				}
			}
		});

		it("file-upload/boundary-contrast gives the bar 3:1, and each row's icon and button", () => {
			const behindBar = colorOf(drawn(track, { color: "neutral" }, theme), "background", theme);
			const filled = colorOf(drawn(bar, { color: "primary" }, theme), "background", theme);
			expect(wcagContrast(filled, behindBar)).toBeGreaterThanOrEqual(3);
			const retry = drawn(button, { color: "neutral", variant: "outline" }, theme);
			const remove = drawn(button, { color: "neutral", variant: "ghost" }, theme);
			for (const behind of pages(theme)) {
				expect(wcagContrast(colorOf(retry, "color", theme), behind)).toBeGreaterThanOrEqual(4.5);
				expect(wcagContrast(colorOf(retry, "borderColor", theme), behind)).toBeGreaterThanOrEqual(3);
				expect(wcagContrast(colorOf(remove, "color", theme), behind)).toBeGreaterThanOrEqual(3);
			}
		});

		it("file-upload/focus-visible gives the ring 3:1 on the page", () => {
			for (const behind of pages(theme)) {
				expect(wcagContrast(resolve("@color.focus", theme), behind)).toBeGreaterThanOrEqual(3);
			}
		});
	});

	it("measures the colors the recipe draws", () => {
		expect(css).toContain(`--file-upload--icon--color: ${fileUploadLook.muted};`);
		expect(css).toContain(`--file-upload--hint--color: ${fileUploadLook.muted};`);
		expect(css).toContain("--file-upload--item--size--color: var(--color--text-weak);");
		expect(css).toContain("--file-upload--message--color: var(--color--error);");
		expect(css).toContain("--file-upload--message--color: var(--color--error-400);");
		expect(css).toContain("--file-upload--area--dragging--border-color: var(--color--focus);");
		expect(css).toContain(
			`--file-upload--area--dragging--background: color-mix(in srgb, var(--color--focus) ${DRAGGING_TINT}%, var(--file-upload--area--background));`,
		);
		for (const { color, variant, light, dark } of fileUploadSurfaces) {
			const classes = `.file-upload.-color-${color}.-variant-${variant})`;
			const rules = css.split("\n}").filter((rule) => rule.includes(classes));
			expect(rules).toHaveLength(2);
			for (const [index, surface] of [light, dark].entries()) {
				const edge = surface.edge.replace("@color.", "--color--");
				expect(rules[index]).toContain(`--file-upload--area--border-color: var(${edge});`);
			}
		}
	});
});
