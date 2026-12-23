import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { wcagContrast } from "culori";

import { tabsColors, tabsVariants } from "./tabsLook";
import { useTabsListRecipe } from "./useTabsListRecipe";
import { useTabsRecipe } from "./useTabsRecipe";
import { useTabsTriggerRecipe } from "./useTabsTriggerRecipe";

type Theme = Record<string, unknown>;
type Slot = Record<string, unknown>;

const MIN_TEXT = 4.5;
const MIN_MARK = 3;

/**
 * WCAG 1.4.3 asks for 4.5:1 between a tab's text and its background, and 1.4.11
 * for 3:1 between what shows the open tab and what's around it. So this measures
 * the text of closed, hovered and open tabs, the open tab's mark and the focus
 * ring, for each color and variant in both themes, twice: in the CSS
 * `useTabsRecipe` writes for the parts `ITabs` renders, and in the list and
 * trigger recipes, for markup of your own.
 *
 * `line` and `soft` paint nothing under the list, so each color is measured on the
 * surfaces the docs name for it: light ones for `light`, dark ones for `dark`, and
 * the page's own for `neutral`.
 */
describe("tabs contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useTabsRecipe(s);
	const css = consumeCSS(s.root, s.options);
	const list = useTabsListRecipe(s);
	const trigger = useTabsTriggerRecipe(s);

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

	/** The `--tabs--` tokens the rule at `selector` sets, by their CSS names, or none. */
	function setBy(selector: string): Record<string, string> {
		const start = css.indexOf(`\n${selector} {`);
		if (start === -1) {
			return {};
		}
		const block = css.slice(start, css.indexOf("\n}", start));
		return Object.fromEntries(
			[...block.matchAll(/--tabs--([a-z-]+): ([^;]+);/g)].map(
				([, name = "", value = ""]) => [name, value] as const,
			),
		);
	}

	/** A color a token holds, as a token of the theme's. */
	function themeColor(value: string | undefined): string {
		const name = /^var\(--(.+)\)$/.exec(value ?? "")?.[1]?.replace("--", ".");
		return name ? `@${name}` : (value ?? "");
	}

	const DARK = ':is(.dark-theme, [data-theme="dark"]) ';

	const cases = tabsColors.flatMap((color) =>
		tabsVariants.flatMap((variant) =>
			(["light", "dark"] as const).map((theme) => {
				const values = (theme === "light" ? colorValues : darkModeColorValues) as Theme;
				const surfaces =
					color === "neutral"
						? [values.background, values.surface]
						: color === "light"
							? ["@color.white", "@color.gray-50"]
							: ["@color.gray-900", "@color.gray-950"];
				return {
					name: `${color} ${variant} in the ${theme} theme`,
					color,
					variant,
					theme,
					values,
					surfaces: surfaces.map((surface) => resolve(surface, values)),
				};
			}),
		),
	);
	type Case = (typeof cases)[number];

	/** What the parts of an `ITabs` are painted with, from the CSS. */
	function partColors({ color, variant, theme }: Case) {
		const target = `.tabs.-color-${color}`;
		const from = theme === "dark" ? DARK : "";
		const tokens: Record<string, string> = {
			...setBy(":where(.tabs)"),
			...setBy(`:where(.tabs.-variant-${variant})`),
			...setBy(`:where(${target})`),
			...setBy(`:where(${target}.-variant-${variant})`),
			...(from && setBy(`:where(${from}${target})`)),
			...(from && setBy(`:where(${from}${target}.-variant-${variant})`)),
		};
		const read = (name: string) => themeColor(tokens[name]);
		return {
			track: read("list--background"),
			closed: read("tab--color"),
			open: read("tab--open--color"),
			openFill: read("tab--open--background"),
			hoverFill: read("tab--hover--background"),
			mark: read("mark--color"),
		};
	}

	/** What the list and trigger recipes paint, from their compound variants. */
	function recipeColors({ color, variant, theme }: Case): ReturnType<typeof partColors> {
		const slot = (recipe: { compoundVariants?: Array<{ match: Slot; css?: unknown }> }): Slot =>
			(recipe.compoundVariants!.find(
				(cv) => cv.match.color === color && cv.match.variant === variant,
			)?.css ?? {}) as Slot;
		const at = (css: Slot, state: string) =>
			(css[theme === "dark" ? `&:dark${state}` : `&${state}`] ?? {}) as Slot;
		const tab = slot(trigger);
		const own = theme === "dark" ? at(tab, "") : tab;
		const fillOf = (part: Slot) => (part.background as string | undefined) ?? "transparent";
		const bar = theme === "dark" ? at(slot(list), "") : slot(list);
		const selected = at(tab, ":aria-selected");
		return {
			track: fillOf(bar),
			closed: String(own.color),
			open: String(selected.color),
			openFill: fillOf(selected),
			hoverFill: fillOf(at(tab, ":hover")),
			// The rule in `line`, and `currentColor` in the others.
			mark: String(selected.borderBottomColor ?? selected.color),
		};
	}

	const sources = [
		{ source: "the parts", colors: partColors },
		{ source: "the list and trigger recipes", colors: recipeColors },
	];
	const measured = sources.flatMap(({ source, colors }) =>
		cases.map((entry) => ({
			...entry,
			name: `${entry.name}, in ${source}`,
			colors: colors(entry),
		})),
	);

	/** The colors under a part, from the top down: its fill, the list's bar, or each surface. */
	function under(fills: Array<string>, { values, surfaces }: Case): Array<string> {
		const fill = fills.find((value) => value !== "transparent");
		return fill ? [resolve(fill, values)] : surfaces;
	}

	it("covers 3 colors × 3 variants × 2 themes, in both", () => {
		expect(measured).toHaveLength(36);
	});

	it.each(measured)("tabs/contrast gives $name text of at least 4.5:1", (entry) => {
		const { closed, open, openFill, hoverFill, track } = entry.colors;
		for (const [state, text, fills] of [
			["closed", closed, [track]],
			["hovered", open, [hoverFill, track]],
			["open", open, [openFill, track]],
		] as const) {
			for (const background of under([...fills], entry)) {
				expect(
					wcagContrast(resolve(text, entry.values), background),
					`${state}: ${text} on ${background}`,
				).toBeGreaterThanOrEqual(MIN_TEXT);
			}
		}
	});

	it.each(measured)("tabs/open-mark gives $name a mark of at least 3:1", (entry) => {
		const { mark, openFill, track } = entry.colors;
		// Against the tab it's in, and against what's around the tab.
		for (const background of [...under([openFill, track], entry), ...under([track], entry)]) {
			expect(
				wcagContrast(resolve(mark, entry.values), background),
				`${mark} on ${background}`,
			).toBeGreaterThanOrEqual(MIN_MARK);
		}
	});

	it("tabs/open-mark draws the mark in every variant, as a border forced colors keep", () => {
		expect(css).toContain(
			"border-block-end: var(--tabs--mark--size) solid var(--tabs--mark--color)",
		);
		const own = consumeCSS(s.root, s.options);
		expect(own).toMatch(
			/\.tabs-trigger:is\(\.-variant-pill, \.-variant-soft\)\[aria-selected="true"\]::after \{[^}]*border-block-end: 2px solid currentColor/,
		);
		expect(own).toMatch(
			/\.tabs-trigger\[aria-selected="true"\] \{\s*@media \(forced-colors: active\) \{\s*border-color: CanvasText !important;/,
		);
	});

	it.each(cases)("tabs/focus-visible gives $name a ring of at least 3:1", (entry) => {
		const { track } = partColors(entry);
		const ring = resolve("@color.focus", entry.values);
		for (const background of under([track], entry)) {
			expect(wcagContrast(ring, background), `${ring} on ${background}`).toBeGreaterThanOrEqual(
				MIN_MARK,
			);
		}
	});
});
