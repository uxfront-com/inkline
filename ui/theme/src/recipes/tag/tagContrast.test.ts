import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useTagRecipe } from "./useTagRecipe";

type Theme = Record<string, unknown>;

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and its background, and 1.4.11 for
 * 3:1 between a focus ring or a control's edge and what it sits on. The tag's
 * background, its hover background and a link's border are `color-mix()`
 * values of the text color over the page, so this blends them itself, on the
 * page's background and its surface, in the light and dark themes. The link's
 * ring is drawn outside the tag, on the page. The remove button's ring is drawn
 * inside it, on the tag's hover background, the lighter of its two.
 */
describe("tag contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useTagRecipe(s);
	const css = consumeCSS(s.root, s.options);

	function resolve(value: unknown, theme: Theme): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, theme);
		}
		const token = String(value);
		if (token === "currentColor") {
			return resolve("@color.text", theme);
		}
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

	/** A token's raw value, as the recipe registers it. */
	function token(name: string): string {
		const variable = s.root.variables.find((v) => v.name === name);
		expect(variable, name).toBeDefined();
		const value = variable!.value;
		if (typeof value === "object" && value !== null && "name" in value) {
			return `@${(value as { name: string }).name}`;
		}
		return value as string;
	}

	/** How much of the text color a `color-mix(in srgb, currentColor N%, transparent)` token keeps. */
	function strength(name: string): number {
		const match = /currentColor (\d+)%, transparent/.exec(token(name));
		expect(match, name).not.toBeNull();
		return Number(match![1]) / 100;
	}

	/** The text color at that strength, over the page. */
	function blend(page: string, text: string, amount: number): string {
		return formatHex(interpolate([page, text], "rgb")(amount));
	}

	/** The color of the ring a rule draws on `:focus-visible`, nested under `selector`. */
	function ring(selector: string): string {
		const start = css.indexOf(`\n${selector} {`);
		expect(start, selector).toBeGreaterThan(-1);
		const block = css.slice(start, css.indexOf("\n}", start));
		const match = /&:focus-visible(?:::after)? \{\s*outline: 2px solid ([^;]+);/.exec(block);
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
		"tag/contrast gives the label at least 4.5:1 at rest $name",
		({ values, page }) => {
			const text = resolve(token("tag.color"), values);
			const background = blend(page, text, strength("tag.background"));
			expect(wcagContrast(text, background), `${text} on ${background}`).toBeGreaterThanOrEqual(
				4.5,
			);
		},
	);

	it.each(cases)(
		"tag/contrast gives the label at least 4.5:1 on hover $name",
		({ values, page }) => {
			const text = resolve(token("tag.color"), values);
			const background = blend(page, text, strength("tag.hover.background"));
			expect(wcagContrast(text, background), `${text} on ${background}`).toBeGreaterThanOrEqual(
				4.5,
			);
		},
	);

	it.each(cases)(
		"tag/link-distinct gives a link's border at least 3:1 $name",
		({ values, page }) => {
			const text = resolve(token("tag.color"), values);
			const border = blend(page, text, strength("tag.link.border-color"));
			expect(wcagContrast(border, page), `${border} on ${page}`).toBeGreaterThanOrEqual(3);
		},
	);

	it.each(cases)(
		"tag/contrast gives the link's focus ring at least 3:1 $name",
		({ values, page }) => {
			const color = resolve(ring('.tag > [data-slot="label"] a'), values);
			expect(wcagContrast(color, page), `${color} on ${page}`).toBeGreaterThanOrEqual(3);
		},
	);

	it.each(cases)(
		"tag/contrast gives the remove button's focus ring at least 3:1 on the tag's hover background $name",
		({ values, page }) => {
			const text = resolve(token("tag.color"), values);
			const background = blend(page, text, strength("tag.hover.background"));
			const color = resolve(ring('.tag > [data-slot="remove"]'), values);
			expect(wcagContrast(color, background), `${color} on ${background}`).toBeGreaterThanOrEqual(
				3,
			);
		},
	);
});
