import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useFieldRecipe } from "./useFieldRecipe";

type Node = {
	type: string;
	query?: string;
	declarations: Record<string, unknown>;
	children: Array<Node>;
};

/**
 * The Field page asks for 4.5:1 for the label, the hint and the error message
 * against the page (`field/text-contrast`, WCAG 1.4.3), in the light and the
 * dark theme, against both page backgrounds of each.
 */
describe("field recipe contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useFieldRecipe(s);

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
		const variable = s.root.variables.find((v) => v.name === `color.${name}`);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		if (typeof variable.value !== "string") {
			throw new Error(`Token ${variable.name} isn't a plain value`);
		}
		return variable.value;
	}

	const pages = (theme: Theme) => [themes[theme].background!, themes[theme].surface!];

	// A setup selector's color, as the `@color.<name>` token it references.
	function selectorColor(query: string, nested?: string) {
		const node = s.root.children.find((child) => (child as Node).query === query) as
			| Node
			| undefined;
		expect(node, query).toBeDefined();
		const block = nested ? node!.children.find((child) => child.query === nested)! : node!;
		const value = block.declarations.color as { name: string };
		return `@${value.name}`;
	}

	it.each(["light", "dark"] as const)(
		"field/text-contrast gives the label and the hint 4.5:1 against the %s page",
		(theme) => {
			const texts = [
				selectorColor('.field > [data-slot="label"]'),
				selectorColor('.field > [data-slot="hint"]'),
			];
			for (const text of texts) {
				for (const page of pages(theme)) {
					expect(
						wcagContrast(resolve(text, theme), page),
						`${text} against ${page}`,
					).toBeGreaterThanOrEqual(4.5);
				}
			}
		},
	);

	it.each(["light", "dark"] as const)(
		"field/text-contrast gives the error message 4.5:1 against the %s page",
		(theme) => {
			const query = '.field > [data-slot="error"]';
			const error =
				theme === "light"
					? selectorColor(query)
					: selectorColor(query, ':is(.dark-theme, [data-theme="dark"]) &');
			for (const page of pages(theme)) {
				expect(wcagContrast(resolve(error, theme), page), page).toBeGreaterThanOrEqual(4.5);
			}
		},
	);
});
