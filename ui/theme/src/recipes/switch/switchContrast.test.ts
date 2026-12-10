import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { formatHex8, wcagContrast } from "culori";

import { useSwitchFieldRecipe } from "./useSwitchFieldRecipe";

type Block = Record<string, unknown>;

/**
 * The Switch page asks for 3:1 between the track and the page, between the
 * thumb and the track, on and off, and for the focus ring (WCAG 1.4.11). Every
 * color is checked against the page backgrounds of the light and the dark
 * theme, since `light` and `dark` keep their look in either mode, and
 * `neutral` uses one gray in both.
 */
// A declaration's value as the recipe writes it: a token reference as `@name`, inside a `calc()` too.
function written(value: unknown): string {
	const node = value as { type?: string; name?: string; value?: Array<unknown> };
	if (node?.type === "reference") {
		return `@${node.name}`;
	}
	if (node?.type === "css") {
		return (node.value ?? []).map(written).join("");
	}
	return String(value);
}

// A block of declarations as the recipe writes them.
function writtenBlock(block: Block): Block {
	return Object.fromEntries(Object.entries(block).map(([key, value]) => [key, written(value)]));
}

describe("useSwitchFieldRecipe contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useUtilitiesPreset(s);
	useModifiersPreset(s);
	const recipe = useSwitchFieldRecipe(s);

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

	// The declarations the recipe's setup draws for a selector, outside any
	// media query.
	function rule(query: string): Block {
		const found = s.root.children.find(
			(child): child is Selector =>
				child.type === "selector" &&
				child.query === query &&
				Object.keys(child.declarations).length > 0,
		);
		if (!found) {
			throw new Error(`No rule for ${query}`);
		}
		return writtenBlock(found.declarations);
	}
	function media(query: string, condition: string): Block | undefined {
		for (const child of s.root.children) {
			if (child.type !== "selector" || child.query !== query) {
				continue;
			}
			const atRule = child.children.find(
				(inner): inner is AtRule => inner.type === "at-rule" && inner.rule === condition,
			);
			if (atRule) {
				return writtenBlock(atRule.declarations);
			}
		}
		return undefined;
	}
	const when = (state: string, part: "track" | "thumb") =>
		`.switch:has(.switch-field${state}) [data-slot="${part}"]`;
	const colors = Object.keys(recipe.variants!.color);
	const thumbOf = (state: string) =>
		s.root.children.some(
			(child) => child.type === "selector" && child.query === when(state, "thumb"),
		)
			? (rule(when(state, "thumb")).backgroundColor as string)
			: undefined;
	const baseThumb = rule('.switch [data-slot="thumb"]').backgroundColor as string;

	const checked = rule(when(":checked", "track"));
	const pages = (theme: Theme) => [themes[theme].background!, themes[theme].surface!];

	const cases = (["light", "dark"] as const).flatMap((theme) =>
		colors.flatMap((color) => {
			const css = rule(when(`.-color-${color}`, "track"));
			return [
				{
					name: `${color} off in the ${theme} theme`,
					theme,
					border: css.borderColor as string,
					fill: css.backgroundColor as string,
					thumb: thumbOf(`.-color-${color}`) ?? baseThumb,
				},
				{
					name: `${color} on in the ${theme} theme`,
					theme,
					border: checked.borderColor as string,
					fill: checked.backgroundColor as string,
					thumb: thumbOf(":checked") ?? baseThumb,
				},
			];
		}),
	);

	it("covers the three colors on and off in both themes", () => {
		expect(cases).toHaveLength(12);
	});

	it.each(cases)(
		"switch/contrast: the $name track has 3:1 against the page",
		({ theme, border }) => {
			for (const page of pages(theme)) {
				expect(
					wcagContrast(resolve(border, theme), page),
					`${border} against ${page}`,
				).toBeGreaterThanOrEqual(3);
			}
		},
	);

	it.each(cases)(
		"switch/contrast: the $name thumb has 3:1 against its track",
		({ theme, fill, thumb }) => {
			expect(
				wcagContrast(resolve(thumb, theme), resolve(fill, theme)),
				`${thumb} against ${fill}`,
			).toBeGreaterThanOrEqual(3);
		},
	);

	it.each(["light", "dark"] as const)(
		"switch/contrast: the focus ring has 3:1 against the page in the %s theme",
		(theme) => {
			const ring = rule(when(":focus-visible", "track")).outlineColor as string;
			for (const page of pages(theme)) {
				expect(
					wcagContrast(resolve(ring, theme), page),
					`${ring} against ${page}`,
				).toBeGreaterThanOrEqual(3);
			}
		},
	);

	it.each(["light", "dark"] as const)(
		"switch/invalid-state: the error border has 3:1 against the page in the %s theme",
		(theme) => {
			const border = rule(when('[aria-invalid="true"]', "track")).borderColor as string;
			for (const page of pages(theme)) {
				expect(
					wcagContrast(resolve(border, theme), page),
					`${border} against ${page}`,
				).toBeGreaterThanOrEqual(3);
			}
		},
	);
	// With more contrast, `neutral` draws its off border in the text color, and
	// `light` and `dark` keep their own.
	const moreContrast = (["light", "dark"] as const).flatMap((theme) =>
		colors.map((color) => {
			const query = when(`.-color-${color}`, "track");
			return {
				name: `${color} in the ${theme} theme`,
				theme,
				border: (media(query, "(prefers-contrast: more)")?.borderColor ??
					rule(query).borderColor) as string,
			};
		}),
	);

	it.each(moreContrast)(
		"switch/more-contrast: the $name off border has 3:1 against the page",
		({ theme, border }) => {
			for (const page of pages(theme)) {
				expect(
					wcagContrast(resolve(border, theme), page),
					`${border} against ${page}`,
				).toBeGreaterThanOrEqual(3);
			}
		},
	);

	// Every color token in a block, resolved for a theme and written in hex, so
	// one color compares equal whichever way its theme spells it.
	type Applied = string | { [key: string]: Applied };
	function applied(value: unknown, theme: Theme): Applied {
		if (typeof value === "string") {
			return value.replaceAll(/@color\.[\w-]+/g, (token) => formatHex8(resolve(token, theme)));
		}
		return Object.fromEntries(
			Object.entries(value as Block).map(([key, inner]) => [key, applied(inner, theme)]),
		);
	}

	it.each(
		["light", "dark"].map((color) => ({
			name: color,
			css: {
				track: rule(when(`.-color-${color}`, "track")),
				thumb: thumbOf(`.-color-${color}`) ?? baseThumb,
			},
		})),
	)("switch/fixed-colors keeps the $name switch the same in both themes", ({ css }) => {
		// No rule of the recipe reads the theme, so each token's value decides.
		expect(
			s.root.children.filter(
				(child) => child.type === "selector" && /dark-theme|data-theme/.test(child.query),
			),
		).toEqual([]);
		expect(applied(css, "dark")).toEqual(applied(css, "light"));
	});
});
