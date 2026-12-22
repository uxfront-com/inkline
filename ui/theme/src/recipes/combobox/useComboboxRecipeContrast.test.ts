import { styleframe } from "@styleframe/core";
import { colorValues, darkModeColorValues, useDesignTokensPreset } from "@styleframe/theme";
import { formatHex, interpolate, wcagContrast } from "culori";

import { COMBOBOX_EMPTY } from "./useComboboxRecipe";

/** `combobox/contrast`: "No results" has 4.5:1 against the panel in both themes. */
describe("useComboboxRecipe contrast", () => {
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
	] as const)("has 4.5:1 for the empty text in the %s theme", (_, theme, panel) => {
		const values = theme as Record<string, string>;
		const share = Number(/currentColor (\d+)%/.exec(COMBOBOX_EMPTY.color)?.[1]) / 100;
		expect(share).toBeGreaterThan(0);
		// A translucent text color over the panel is the two mixed in sRGB.
		const background = resolve(panel, values);
		const mixed = interpolate([background, resolve("@color.text", values)], "rgb")(share);
		expect(wcagContrast(formatHex(mixed), background)).toBeGreaterThanOrEqual(4.5);
	});
});
