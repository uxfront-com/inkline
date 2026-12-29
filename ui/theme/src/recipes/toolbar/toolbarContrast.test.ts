import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { wcagContrast } from "culori";

import { useToolbarRecipe } from "./useToolbarRecipe";

/** What WCAG 1.4.11 asks of a line that means something, which the standard asks of a separator. */
const MIN_GRAPHIC = 3;

/**
 * The separator is all a Toolbar draws: the bar has no text, no color and no state of its own. So this
 * measures the line in the CSS `useToolbarRecipe` writes, on the page and on its surface, in both themes.
 */
describe("toolbar contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useToolbarRecipe(s);
	const css = consumeCSS(s.root, s.options);

	type Theme = Record<string, unknown>;

	function resolve(value: unknown, theme: Theme): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, theme);
		}
		const token = String(value);
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const themed = theme[name.replace(/^color\./, "")];
		if (themed !== undefined) {
			return resolve(themed, theme);
		}
		const variable = s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		return resolve(variable.value, theme);
	}

	const line = /--toolbar--separator--color: var\(--color--([a-z0-9-]+)\);/.exec(css)?.[1];

	const cases = Object.entries({ light: colorValues, dark: darkModeColorValues }).flatMap(
		([name, values]) =>
			(["background", "surface"] as const).map((surface) => ({
				name: `the ${surface} in the ${name} theme`,
				ratio: wcagContrast(
					resolve(`@color.${line}`, values as Theme),
					resolve(values[surface], values as Theme),
				),
			})),
	);

	it("covers the page and its surface in two themes", () => {
		expect(line).toBeDefined();
		expect(cases).toHaveLength(4);
	});

	it.each(cases)("toolbar/separator-contrast gives a separator 3:1 on $name", ({ ratio }) => {
		expect(ratio).toBeGreaterThanOrEqual(MIN_GRAPHIC);
	});
});
