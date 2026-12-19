import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useTagGroupRecipe } from "./useTagGroupRecipe";

type Theme = Record<string, unknown>;

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and its background, and 1.4.11 for
 * 3:1 between a focus ring and what it sits on. The empty state's text is a
 * `color-mix()` of the text color over the page, so this blends it itself, on
 * the page's background and its surface, in the light and dark themes. The
 * rings on the list and the empty state are drawn outside them, on the page.
 */
describe("tag group contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useTagGroupRecipe(s);
	const css = consumeCSS(s.root, s.options);

	function resolve(value: unknown, theme: Theme): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, theme);
		}
		const token = String(value);
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const themed = name.startsWith("color.") ? theme[name.slice("color.".length)] : undefined;
		if (themed !== undefined) {
			return resolve(themed, theme);
		}
		const variable = s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		return resolve(variable.value, theme);
	}

	/** A token's value, as the recipe registers it, with its references written `@name`. */
	function token(name: string): string {
		const variable = s.root.variables.find((v) => v.name === name);
		expect(variable, name).toBeDefined();
		// A value with a reference in it is a list of parts, like `["color-mix(… ", @color.text, " 75%…"]`.
		const value = variable!.value as string | { value: Array<string | { name: string }> };
		if (typeof value === "string") {
			return value;
		}
		return value.value.map((part) => (typeof part === "string" ? part : `@${part.name}`)).join("");
	}

	/** The color and strength of a `color-mix(in srgb, <color> N%, transparent)` token. */
	function mix(name: string): { color: string; amount: number } {
		const match = /color-mix\(in srgb, (@[\w.-]+) (\d+)%, transparent\)/.exec(token(name));
		expect(match, name).not.toBeNull();
		return { color: match![1]!, amount: Number(match![2]) / 100 };
	}

	/** A color at that strength, over the page. */
	function blend(page: string, color: string, amount: number): string {
		return formatHex(interpolate([page, color], "rgb")(amount));
	}

	/** The color of the ring a rule draws on `:focus-visible`, nested under `selector`. */
	function ring(selector: string): string {
		const start = css.indexOf(`\n${selector} {`);
		expect(start, selector).toBeGreaterThan(-1);
		const block = css.slice(start, css.indexOf("\n}", start));
		const match = /&:focus-visible \{\s*outline: 2px solid ([^;]+);/.exec(block);
		expect(match, selector).not.toBeNull();
		const value = match![1]!.trim();
		const name = /^var\(--(.+)\)$/.exec(value)?.[1]?.replace("--", ".");
		return name ? `@${name}` : value;
	}

	const cases = [
		{ theme: "light", values: colorValues as Theme },
		{ theme: "dark", values: darkModeColorValues as Theme },
	].flatMap(({ theme, values }) =>
		(["background", "surface"] as const).map((page) => ({
			name: `on the ${theme} ${page}`,
			values,
			page: resolve(values[page], values),
		})),
	);

	it("covers the page's background and surface in both themes", () => {
		expect(cases).toHaveLength(4);
	});

	it.each(cases)(
		"tag-group/contrast gives the empty state's text at least 4.5:1 $name",
		({ values, page }) => {
			const { color, amount } = mix("tag-group.empty.color");
			const text = blend(page, resolve(color, values), amount);
			expect(wcagContrast(text, page), `${text} on ${page}`).toBeGreaterThanOrEqual(4.5);
		},
	);

	it.each(cases)(
		"tag-group/contrast gives the focus ring on the list and the empty state at least 3:1 $name",
		({ values, page }) => {
			const color = resolve(
				ring('.tag-group > [data-slot="list"], .tag-group > [data-slot="empty"]'),
				values,
			);
			expect(wcagContrast(color, page), `${color} on ${page}`).toBeGreaterThanOrEqual(3);
		},
	);
});
