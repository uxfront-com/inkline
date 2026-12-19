import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { toastSurface, toastTypeColors } from "./toastTypeColors";

/**
 * WCAG 1.4.3 asks for 4.5:1 between the message and the toast, and 1.4.11 for 3:1 between the toast
 * and its icon and border, which say its type. Each is checked against the toast's own surface, in
 * the light theme and the dark one.
 */
describe("toast contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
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

	const themes = [
		{ theme: "light", dark: false, surface: toastSurface.light },
		{ theme: "dark", dark: true, surface: toastSurface.dark },
	] as const;

	it.each(themes)(
		"toast/contrast gives the message 4.5:1 in the $theme theme",
		({ dark, surface }) => {
			expect(
				wcagContrast(resolve(surface.color, dark), resolve(surface.background, dark)),
			).toBeGreaterThanOrEqual(4.5);
		},
	);

	const cases = Object.entries(toastTypeColors).flatMap(([type, colors]) =>
		themes.map(({ theme, dark, surface }) => ({
			name: `${type} in the ${theme} theme`,
			color: dark ? colors.dark : colors.light,
			dark,
			surface,
		})),
	);

	it("covers the four types in both themes", () => {
		expect(cases).toHaveLength(8);
	});

	it.each(cases)(
		"toast/contrast gives the icon and the border of $name 3:1 against the toast",
		({ color, dark, surface }) => {
			expect(
				wcagContrast(resolve(color, dark), resolve(surface.background, dark)),
			).toBeGreaterThanOrEqual(3);
		},
	);
});
