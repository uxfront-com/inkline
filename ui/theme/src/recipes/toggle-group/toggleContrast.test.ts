import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useToggleGroupItemRecipe } from "./useToggleGroupItemRecipe";

type Slot = Record<string, unknown>;

/** WCAG 1.4.3 for a label's text. */
const TEXT = 4.5;
/** WCAG 1.4.11 for the ring, and what the Open Components Toggle Group asks between on and off. */
const STATE = 3;

/** What people do to an item, by the modifier that styles it. */
const STATES = ["hover", "focus", "active"];

/**
 * An item's text against its fill, on and off, in each state, in the light and the dark theme, and
 * what's on against what's off. `outline` and `ghost` have no fill, so they're checked on the page
 * they're made for: a dark one for `light`, a light one for `dark` and the theme's for `neutral`.
 *
 * A disabled item isn't measured: WCAG 1.4.3 and 1.4.11 exempt a control that can't be used.
 *
 * It reads what the recipe declares. Which rule wins in a browser is for the browser to say.
 */
describe("toggle contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useToggleGroupItemRecipe(s);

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

	const focus = recipe.base!["&:focus-visible"] as Slot;

	const cases = recipe.compoundVariants!.flatMap((cv) =>
		[
			{ theme: "light", values: colorValues as Slot },
			{ theme: "dark", values: darkModeColorValues as Slot },
		].map(({ theme, values }) => {
			const css = cv.css as Record<string, Slot | undefined>;
			const inDark = theme === "dark";
			const onDarkPage = cv.match.color === "light" || (cv.match.color === "neutral" && inDark);
			const page = onDarkPage ? "@color.gray-900" : "@color.white";

			/** What a chain of modifiers declares, over the item at rest. The dark theme's comes last. */
			const look = (rest: Slot, chain: string) => {
				const own = css[`&:${chain}`];
				const dark = inDark ? css[`&:dark:${chain}`] : undefined;
				const merged = { ...rest, ...own, ...dark };
				return {
					declared: inDark ? dark !== undefined : own !== undefined,
					fill: resolve(merged.background ?? page, values),
					text: resolve(merged.color, values),
				};
			};
			const themed = inDark ? css["&:dark"] : undefined;
			const rest: Slot = { ...cv.css, ...themed };
			return {
				name: `${String(cv.match.color)} ${String(cv.match.variant)} in the ${theme} theme`,
				off: { fill: resolve(rest.background ?? page, values), text: resolve(rest.color, values) },
				offIn: (state: string) => look(rest, state),
				on: look(rest, "aria-pressed"),
				onIn: (state: string) => look(rest, `aria-pressed:${state}`),
				checked: look(rest, "has-checked"),
				page: resolve(page, values),
				ring: resolve(focus.outlineColor, values),
			};
		}),
	);

	it("covers the nine color × variant compounds in both themes", () => {
		expect(cases).toHaveLength(18);
		expect(new Set(cases.map(({ name }) => name)).size).toBe(18);
	});

	it.each(cases)("toggle-group/text-contrast gives $name text of 4.5:1 when it's off", (entry) => {
		expect(wcagContrast(entry.off.text, entry.off.fill), "at rest").toBeGreaterThanOrEqual(TEXT);
		for (const state of STATES) {
			const { text, fill } = entry.offIn(state);
			expect(wcagContrast(text, fill), state).toBeGreaterThanOrEqual(TEXT);
		}
	});

	it.each(cases)("toggle-group/text-contrast gives $name text of 4.5:1 when it's on", (entry) => {
		expect(entry.on.declared).toBe(true);
		expect(wcagContrast(entry.on.text, entry.on.fill), "at rest").toBeGreaterThanOrEqual(TEXT);
		for (const state of STATES) {
			const look = entry.onIn(state);
			// Without its own declaration, the one for an item that's off wins.
			expect(look.declared, `on, ${state}`).toBe(true);
			expect(look, state).toEqual(entry.on);
		}
		// A checked radio's item looks like a pressed button.
		expect(entry.checked).toEqual(entry.on);
	});

	it.each(cases)("toggle-group/on-is-visible fills $name 3:1 apart, on and off", ({ on, off }) => {
		expect(wcagContrast(on.fill, off.fill)).toBeGreaterThanOrEqual(STATE);
	});

	it.each(cases)("toggle-group/on-is-not-hover keeps $name on apart from off in use", (entry) => {
		for (const state of STATES) {
			const { fill } = entry.offIn(state);
			expect(wcagContrast(entry.on.fill, fill), state).toBeGreaterThanOrEqual(STATE);
		}
	});

	it.each(cases)("toggle-group/state-contrast gives $name a ring of 3:1 on its page", (entry) => {
		expect(wcagContrast(entry.ring, entry.page)).toBeGreaterThanOrEqual(STATE);
	});
});
