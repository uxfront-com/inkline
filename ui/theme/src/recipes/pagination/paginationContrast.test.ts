import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { usePaginationEllipsisRecipe, usePaginationItemRecipe } from "./index";

type Slot = Record<string, unknown>;

/** WCAG 1.4.3 for a page's number. */
const TEXT = 4.5;
/** WCAG 1.4.11 for the ring, and WCAG 1.4.1 between the current page and the others. */
const STATE = 3;

const COLORS = ["light", "dark", "neutral"];
const VARIANTS = ["solid", "outline", "soft", "subtle", "ghost", "link"];
const THEMES = [
	{ theme: "light", values: colorValues as Slot },
	{ theme: "dark", values: darkModeColorValues as Slot },
];
/** What people do to an item, by the modifier that styles it. */
const STATES = ["rest", "hover", "focus", "active"];

/**
 * An item's text against its fill in each color, variant and theme, at rest, on hover, on focus, when
 * pressed and as the current page. A variant without a fill sits on the surface the docs name for its
 * color: a light one for `light`, a dark one for `dark` and the theme's page for `neutral`.
 *
 * A disabled item isn't measured: WCAG 1.4.3 and 1.4.11 exempt a control that can't be used.
 *
 * It reads what the recipe declares, merged as the runtime merges it: the last declaration of a
 * property in a state wins. Which rule wins between states is for the browser to say.
 */
describe("pagination contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = usePaginationItemRecipe(s);
	const ellipsis = usePaginationEllipsisRecipe(s);

	function resolve(value: unknown, theme: Slot): string {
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

	/** What the compounds that match `props` declare, by state, the way the runtime merges them. */
	function declared(compounds: typeof recipe.compoundVariants, props: Record<string, string>) {
		const merged: Record<string, Slot> = { rest: {} };
		for (const { match, css = {} } of compounds as Array<{ match: Slot; css?: Slot }>) {
			if (Object.entries(match).some(([axis, value]) => props[axis] !== value)) {
				continue;
			}
			for (const [key, value] of Object.entries(css)) {
				if (typeof value === "object" && value !== null) {
					merged[key] = { ...merged[key], ...value };
				} else {
					merged.rest![key] = value;
				}
			}
		}
		return merged;
	}

	const surface = (color: string) => {
		if (color === "neutral") {
			return "@color.background";
		}
		return color === "light" ? "@color.white" : "@color.gray-900";
	};

	const cases = COLORS.flatMap((color) =>
		VARIANTS.flatMap((variant) =>
			THEMES.map(({ theme, values }) => {
				const page = surface(color);
				const look = (state: string, props: { active?: string; disabled?: string } = {}) => {
					const css = declared(recipe.compoundVariants, {
						color,
						variant,
						active: "false",
						disabled: "false",
						...props,
					});
					const dark = theme === "dark";
					const { background = "transparent", color: text } = {
						...css.rest,
						...(state !== "rest" && css[`&:${state}`]),
						...(dark && css["&:dark"]),
						...(dark && state !== "rest" && css[`&:${state}`]),
						...(dark && state !== "rest" && css[`&:dark:${state}`]),
					};
					return {
						fill: resolve(background === "transparent" ? page : background, values),
						text: resolve(text, values),
					};
				};
				return {
					name: `${color} ${variant} in the ${theme} theme`,
					color,
					theme,
					values,
					page,
					look,
				};
			}),
		),
	);

	it("covers the 3 colors and 6 variants in both themes", () => {
		expect(new Set(cases.map(({ name }) => name)).size).toBe(36);
	});

	it.each(cases)("pagination/text-contrast gives $name 4.5:1 in every state", ({ look }) => {
		for (const state of STATES) {
			const { text, fill } = look(state);
			expect(wcagContrast(text, fill), state).toBeGreaterThanOrEqual(TEXT);
		}
	});

	it.each(cases)("pagination/text-contrast gives $name 4.5:1 as the current page", ({ look }) => {
		for (const state of STATES) {
			const { text, fill } = look(state, { active: "true" });
			expect(wcagContrast(text, fill), state).toBeGreaterThanOrEqual(TEXT);
			// It keeps its fill, whatever people do to it.
			expect({ text, fill }, state).toEqual(look("rest", { active: "true" }));
		}
	});

	it.each(cases)(
		"pagination/current-visible sets $name 3:1 apart from its surface and the other pages",
		({ look, page, values }) => {
			const current = look("rest", { active: "true" });
			expect(wcagContrast(current.fill, resolve(page, values))).toBeGreaterThanOrEqual(STATE);
			for (const state of STATES) {
				const other = look(state);
				expect(wcagContrast(current.fill, other.fill), state).toBeGreaterThanOrEqual(STATE);
			}
		},
	);

	it.each(cases)("keeps the resting look of $name while it's disabled", ({ look }) => {
		for (const state of STATES) {
			expect(look(state, { disabled: "true" }), state).toEqual(look("rest"));
		}
	});

	it.each(cases)("pagination/focus-ring gives $name a ring of 3:1 on its surface", (entry) => {
		const ring = recipe.base!["&:focus-visible"] as Slot;
		expect(
			wcagContrast(resolve(ring.outlineColor, entry.values), resolve(entry.page, entry.values)),
		).toBeGreaterThanOrEqual(STATE);
	});

	it.each(COLORS.flatMap((color) => THEMES.map((theme) => ({ color, ...theme }))))(
		"gives the $color ellipsis 4.5:1 in the $theme theme",
		({ color, theme, values }) => {
			const css = declared(ellipsis.compoundVariants, { color });
			const { color: text } = { ...css.rest, ...(theme === "dark" && css["&:dark"]) };
			expect(
				wcagContrast(resolve(text, values), resolve(surface(color), values)),
			).toBeGreaterThanOrEqual(TEXT);
		},
	);
});
