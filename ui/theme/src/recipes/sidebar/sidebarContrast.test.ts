import { styleframe } from "@styleframe/core";
import type { Container, Selector } from "@styleframe/core";
import {
	useDesignTokensPreset,
	useGlobalPreset,
	useModifiersPreset,
	useUtilitiesPreset,
} from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { NAV } from "./styleSidebarNav";
import { useSidebarGroupLabelRecipe } from "./useSidebarGroupLabelRecipe";
import { useSidebarMenuBadgeRecipe } from "./useSidebarMenuBadgeRecipe";
import { useSidebarMenuButtonRecipe } from "./useSidebarMenuButtonRecipe";
import { useSidebarMenuSubButtonRecipe } from "./useSidebarMenuSubButtonRecipe";
import { useSidebarRecipe } from "./useSidebarRecipe";

type Slot = Record<string, unknown>;

const TEXT = 4.5;
const GRAPHIC = 3;
/** What a browser gives a button that has no color of its own, in both themes. */
const BUTTON_TEXT = "#000000";
const STATES = ["rest", "hover", "focus", "active"] as const;
const THEMES = [
	{ theme: "light", values: colorValues as Slot },
	{ theme: "dark", values: darkModeColorValues as Slot },
] as const;

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and what's behind it, and 1.4.11 for 3:1 around what people
 * need to see to use a control: the buttons, the arrow, the mark on the current link and the focus ring.
 * Each is checked on the nine panels, in both themes.
 */
describe("sidebar contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	// It gives every hovered `<a>` a color, over the one its recipe has.
	useGlobalPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipes = {
		panel: useSidebarRecipe(s),
		link: useSidebarMenuButtonRecipe(s),
		"nested link": useSidebarMenuSubButtonRecipe(s),
		heading: useSidebarGroupLabelRecipe(s),
		badge: useSidebarMenuBadgeRecipe(s),
	};

	function resolve(value: unknown, theme: Slot): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${String(value.name)}`, theme);
		}
		const token = String(value).replace(/^var\(--(\w+)--([\w-]+)\)$/, "@$1.$2");
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const own = name.startsWith("color.") ? theme[name.slice("color.".length)] : undefined;
		const found = own ?? s.root.variables.find((v) => v.name === name)?.value;
		if (found === undefined) {
			throw new Error(`Unknown token ${token}`);
		}
		return resolve(found, theme);
	}

	/** A recipe's color and background in a state: the base, each matching compound, then the dark theme's. */
	function look(part: keyof typeof recipes, props: Slot, state: string, dark: boolean): Slot {
		const { base, compoundVariants = [] } = recipes[part];
		const layers = [
			base,
			...compoundVariants
				.filter(({ match }) =>
					Object.entries(match).every(([axis, value]) => props[axis] === value),
				)
				.map(({ css }) => css),
		].filter(Boolean) as Array<Slot>;
		const keys = [
			...(dark ? ["&:dark"] : []),
			...(state === "rest" ? [] : [`&:${state}`]),
			...(dark && state !== "rest" ? [`&:dark:${state}`] : []),
		];
		const found: Slot = {};
		const take = (css: Slot) => {
			if (css.color) {
				found.color = css.color;
			}
			if (css.background) {
				found.background = css.background;
			}
		};
		layers.forEach(take);
		for (const key of keys) {
			for (const layer of layers) {
				for (const [name, css] of Object.entries(layer)) {
					if (name.replace("hover-capable:", "") === key) {
						take(css as Slot);
					}
				}
			}
		}
		return found;
	}

	/** The rules for a state inside a rule, and inside its media queries. */
	function statesIn(rule: Container, state: string): Array<Selector> {
		return rule.children.flatMap((child) => {
			if (child.type === "at-rule") {
				return statesIn(child, state);
			}
			return child.type === "selector" && child.query === `&:${state}` ? [child] : [];
		});
	}

	/** The last color that rules give in a state, with a token as `@name`. */
	const colorOf = (rules: Array<Selector>, state: string): string | undefined =>
		[...rules, ...rules.flatMap((rule) => statesIn(rule, state))]
			.flatMap(({ declarations: { color } }) => {
				if (typeof color === "string") {
					return [color];
				}
				return typeof color === "object" && color !== null && "name" in color
					? [`@${color.name}`]
					: [];
			})
			.at(-1);

	const selectors = s.root.children.filter((child): child is Selector => child.type === "selector");
	const globalHover = colorOf(
		selectors.filter(({ query }) => query === "a"),
		"hover",
	);

	/**
	 * The color `ISidebar` gives a part. `inherit` is the color around it, and with no rule at all it's
	 * `otherwise`.
	 */
	function inside(
		slot: string,
		state: string,
		around: string,
		otherwise: string,
		panel = "",
	): string {
		const own = NAV.replace("[data-color]", `[data-color="${panel}"]`);
		const rules = selectors.filter(
			({ query }) =>
				(query.startsWith(`${NAV} `) || query.startsWith(`${own} `)) &&
				query.includes(`[data-slot="${slot}"]`) &&
				!/svg|:empty|dialog|collapsed/.test(query),
		);
		const color = colorOf(rules, state);
		return color === undefined ? otherwise : color === "inherit" ? around : color;
	}

	const cases = THEMES.flatMap(({ theme, values }) =>
		["light", "dark", "neutral"].flatMap((color) =>
			["solid", "soft", "subtle"].map((variant) => {
				const dark = theme === "dark";
				const own = look("panel", { color, variant }, "rest", dark);
				const parts: Array<{ name: string; css: Slot; least: number }> = [];
				const add = (name: string, css: Slot, least: number) => parts.push({ name, css, least });

				for (const state of STATES) {
					for (const part of ["link", "nested link"] as const) {
						for (const active of ["false", "true"]) {
							const css = look(part, { color, variant: "ghost", active }, state, dark);
							// A link that's hovered or pressed is under the pointer, and the recipe's color loses there.
							if (state === "hover" || state === "active") {
								css.color = inside(
									"link",
									"hover",
									own.color as string,
									globalHover ?? BUTTON_TEXT,
									color,
								);
							}
							const name = `${active === "true" ? "current " : ""}${part}, ${state}`;
							add(name, css, TEXT);
							// The mark is a border in `currentColor`, over the link's own background.
							if (active === "true") {
								add(`mark on a ${name}`, css, GRAPHIC);
							}
							if (part === "link") {
								const arrow = inside("chevron", state, css.color as string, css.color as string);
								add(`arrow on a ${name}`, { ...css, color: arrow }, GRAPHIC);
							}
						}
					}
				}
				add("heading", look("heading", { color }, "rest", dark), TEXT);
				add("badge", look("badge", {}, "rest", dark), TEXT);
				for (const state of ["rest", "hover"]) {
					for (const slot of ["action", "toggle", "open"]) {
						const css = { color: inside(slot, state, own.color as string, BUTTON_TEXT) };
						add(`${slot} button, ${state}`, css, GRAPHIC);
					}
				}
				add("focus ring", { color: "@color.primary" }, GRAPHIC);
				return { theme, color, variant, values, background: own.background, parts };
			}),
		),
	);

	it("covers the nine panels in both themes", () => {
		expect(cases).toHaveLength(18);
		expect(globalHover).toBeDefined();
	});

	it.each(cases)(
		"sidebar/contrast holds on a $color $variant sidebar in the $theme theme",
		({ values, background, parts }) => {
			const low = parts
				.map(({ name, css, least }) => {
					const behind =
						css.background && css.background !== "transparent" ? css.background : background;
					const ratio = wcagContrast(resolve(css.color, values), resolve(behind, values));
					return { name, ratio: ratio.toFixed(2), least };
				})
				.filter(({ ratio, least }) => Number(ratio) < least);
			expect(low).toEqual([]);
		},
	);
});
