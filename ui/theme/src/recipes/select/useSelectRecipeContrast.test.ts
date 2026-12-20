import { styleframe } from "@styleframe/core";
import { colorValues, darkModeColorValues, useDesignTokensPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { fieldSurfaceCompoundVariants } from "../input/createFieldRecipe";
import { selectSurfaces } from "./useSelectRecipe";

/**
 * `select/contrast`: the field takes the Input's surface, whose text, placeholder and border
 * `fieldSurfaceContrast.test.ts` holds to 4.5:1 and 3:1, so these check that it's the same one, then
 * check the panel's text and rule against the panel in both themes.
 */
describe("useSelectRecipe contrast", () => {
	it("takes the Input's surface for each of the nine colors and variants", () => {
		const surfaces = selectSurfaces();
		expect(surfaces).toHaveLength(9);
		for (const cv of fieldSurfaceCompoundVariants().filter((c) => c.match.variant)) {
			const css = cv.css as Record<string, Record<string, string> | string>;
			const surface = surfaces.find(
				(s) => s.color === cv.match.color && s.variant === cv.match.variant,
			)!;
			expect(surface.light.background).toBe(css.background);
			expect(surface.light.color).toBe(css.color);
			expect([css.borderColor, css.borderBottomColor]).toContain(surface.light.border);
		}
	});

	const s = styleframe();
	useDesignTokensPreset(s);
	const resolve = (token: string, theme: Record<string, string>): string => {
		const name = token.slice("@color.".length);
		const themed = theme[name];
		if (themed) {
			return themed.startsWith("@") ? resolve(themed, theme) : themed;
		}
		const value = s.root.variables.find((v) => v.name === `color.${name}`)?.value;
		if (typeof value !== "string") {
			throw new Error(`Unknown token ${token}`);
		}
		return value;
	};

	it.each([
		["light", colorValues, "@color.white"],
		["dark", darkModeColorValues, "@color.gray-900"],
	] as const)("has 4.5:1 for the panel's text in the %s theme", (_, theme, panel) => {
		const values = theme as Record<string, string>;
		expect(
			wcagContrast(resolve("@color.text", values), resolve(panel, values)),
		).toBeGreaterThanOrEqual(4.5);
	});
});
