import { createUseRecipe } from "@styleframe/theme";

import {
	TABS_MARK_SIZE,
	tabsColors,
	onLight,
	tabsPalettes,
	tabsSizes,
	tabsSizeValues,
	tabsVariants,
} from "./tabsLook";
import type { TabsSize } from "./tabsLook";

/** A dark theme around the tabs, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** The height a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";

/** Each size's least height and its icons' size, from the Open Components Tabs. */
const partSizes = {
	sm: { minHeight: "2rem", iconSize: "0.875rem" },
	md: { minHeight: "2.5rem", iconSize: "1rem" },
	lg: { minHeight: "3rem", iconSize: "1.125rem" },
} satisfies Record<TabsSize, { minHeight: string; iconSize: string }>;

const spacing = (multiple: number) => `calc(@spacing * ${multiple})`;

/** The tokens one size sets, by their names without `tabs.`. */
function sizeTokens(size: TabsSize): Record<string, string> {
	const values = tabsSizeValues[size];
	return {
		gap: spacing(values.gap),
		"list.gap": spacing(values.listGap),
		"tab.min-height": partSizes[size].minHeight,
		"tab.padding-block": spacing(values.paddingBlock),
		"tab.padding-inline": spacing(values.paddingInline),
		"tab.gap": spacing(values.tabGap),
		"tab.font-size": values.fontSize,
		"icon.size": partSizes[size].iconSize,
	};
}

/**
 * Tabs root recipe — the wrapper that lays out the tab bar and the panels. Its
 * `orientation` flips the flex direction, and its `size` sets the gap.
 *
 * It also styles the parts inside it by the `data-slot` `ITabs` renders: the
 * `list`, each `tab` with its `leading` icon, then the `panels`, with an `item`
 * around each `panel`. That's what its `color` and `variant` are for. Markup of
 * your own without those attributes takes them on the `tabs-list` and
 * `tabs-trigger` recipes, and only the layout from this one.
 *
 * The parts' look goes through the Open Components Tabs' 19 tokens, from
 * `--tabs--gap` to `--tabs--icon--size`, and five more that `pill` and `soft`
 * need: `--tabs--list--padding`, `--tabs--list--radius`,
 * `--tabs--list--background`, `--tabs--tab--open--background` and
 * `--tabs--tab--open--box-shadow`. Each is set at zero specificity, so one class
 * of yours that sets one wins.
 *
 * Those selectors use `:has()`, pseudo-elements and media queries, which are raw
 * CSS rather than registered modifiers, so they're declared in the `setup`
 * callback.
 */
export const useTabsRecipe = createUseRecipe(
	"tabs",
	{
		base: {
			display: "flex",
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				line: {},
				pill: {},
				soft: {},
			},
			orientation: {
				horizontal: {
					flexDirection: "column",
				},
				vertical: {
					flexDirection: "row",
				},
			},
			size: {
				sm: { gap: `@${tabsSizeValues.sm.gap}` },
				md: { gap: `@${tabsSizeValues.md.gap}` },
				lg: { gap: `@${tabsSizeValues.lg.gap}` },
			},
		},
		compoundVariants: [
			...tabsColors.map((color) => ({ match: { color }, className: `-color-${color}` })),
			...tabsVariants.map((variant) => ({ match: { variant }, className: `-variant-${variant}` })),
			...tabsSizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		],
		defaultVariants: {
			color: "neutral",
			variant: "line",
			orientation: "horizontal",
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default colors may not define `color.focus`, so the ring falls
		// back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";

		const defaults: Record<string, string> = {
			...sizeTokens("md"),
			"list.padding": "0rem",
			"list.radius": "0rem",
			"list.background": "transparent",
			"list.border-color": onLight.line,
			// Vertical tabs: how wide the list starts, and the least room its panel needs beside it.
			"list.width": "12rem",
			"panel.min-width": "18rem",
			"panel.radius": "0.25rem",
			"tab.radius": "0rem",
			"tab.color": onLight.text,
			"tab.hover.background": "transparent",
			"tab.open.color": onLight.open,
			"tab.open.background": "transparent",
			"tab.open.box-shadow": "none",
			"tab.disabled.opacity": "0.5",
			"mark.size": TABS_MARK_SIZE,
			"mark.color": onLight.open,
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`tabs.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `tabs.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(target, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`useTabsRecipe: no \`tabs.${name}\` token to set.`);
					}
					variable(token, value);
				}
			});

		// Every token on every Tabs, so one inside another's panel starts from its own.
		set(":where(.tabs)", defaults);
		set(":where(.tabs.-size-sm)", sizeTokens("sm"));
		set(":where(.tabs.-size-lg)", sizeTokens("lg"));
		set(":where(.tabs.-variant-pill)", {
			"list.padding": spacing(0.25),
			"list.radius": "@border-radius.lg",
			"tab.radius": "@border-radius.md",
			"tab.open.box-shadow": "@box-shadow.sm",
		});
		set(":where(.tabs.-variant-soft)", { "tab.radius": "@border-radius.md" });
		for (const { color, light, dark } of tabsPalettes) {
			for (const [theme, palette] of [
				["", light],
				[`${DARK} `, dark],
			] as const) {
				const target = `${theme}.tabs.-color-${color}`;
				set(`:where(${target})`, {
					"list.border-color": palette.line,
					"tab.color": palette.text,
					"tab.open.color": palette.open,
					"mark.color": palette.open,
				});
				set(`:where(${target}.-variant-pill)`, {
					"list.background": palette.track,
					"tab.open.background": palette.raised,
				});
				set(`:where(${target}.-variant-soft)`, {
					"tab.hover.background": palette.tint,
					"tab.open.background": palette.tint,
				});
			}
		}

		const vertical = '.tabs[data-orientation="vertical"]';
		const list = '> [data-slot="list"]';
		const tab = `.tabs ${list} > [data-slot="tab"]`;
		const verticalTab = `${vertical} ${list} > [data-slot="tab"]`;
		const open = '[aria-selected="true"]';
		const disabled = '[aria-disabled="true"]';
		const item = '.tabs > [data-slot="panels"] > [data-slot="item"]';

		// The root's gap follows the token once it holds the parts.
		selector(`.tabs:has(${list})`, {
			gap: "@tabs.gap",
			minWidth: "0",
		});

		// Tabs that don't fit wrap onto more rows, so every one stays in sight, down to 320px and at
		// 400% zoom, with no script.
		selector(`.tabs ${list}`, {
			display: "flex",
			flexWrap: "wrap",
			gap: "@tabs.list.gap",
			boxSizing: "border-box",
			minWidth: "0",
			padding: "@tabs.list.padding",
			borderRadius: "@tabs.list.radius",
			background: "@tabs.list.background",
		});
		selector(`.tabs.-variant-line ${list}`, {
			borderBlockEnd: "1px solid @tabs.list.border-color",
		});

		// A min-height and no height, and labels that wrap, so larger text or wider spacing cuts
		// nothing off.
		selector(tab, {
			position: "relative",
			display: "inline-flex",
			alignItems: "center",
			gap: "@tabs.tab.gap",
			boxSizing: "border-box",
			minWidth: "1.5rem",
			maxWidth: "100%",
			minHeight: "@tabs.tab.min-height",
			paddingBlock: "@tabs.tab.padding-block",
			paddingInline: "@tabs.tab.padding-inline",
			borderRadius: "@tabs.tab.radius",
			color: "@tabs.tab.color",
			fontFamily: "inherit",
			fontSize: "@tabs.tab.font-size",
			fontWeight: "@font-weight.medium",
			lineHeight: "@line-height.normal",
			textAlign: "start",
			textDecoration: "none",
			overflowWrap: "anywhere",
			cursor: "pointer",
			// No delay or double-tap zoom on a tap.
			touchAction: "manipulation",
			"@media (prefers-reduced-motion: no-preference)": {
				transition: "color 150ms ease-in-out, background-color 150ms ease-in-out",
			},
		});
		selector(`${tab}:hover:not(${disabled})`, {
			"@media (hover: hover)": {
				color: "@tabs.tab.open.color",
				backgroundColor: "@tabs.tab.hover.background",
			},
		});
		selector(`${tab}${open}, ${tab}${open}:hover`, {
			color: "@tabs.tab.open.color",
			backgroundColor: "@tabs.tab.open.background",
			boxShadow: "@tabs.tab.open.box-shadow",
		});
		// Faded from the full text color, since a closed tab's at half would be too faint to read.
		selector(`${tab}${disabled}`, {
			color: "@tabs.tab.open.color",
			opacity: "@tabs.tab.disabled.opacity",
			cursor: "not-allowed",
		});

		// The mark, on the edge that faces the panel, over a `line` list's rule and as long as the
		// label in the others. It's what says which tab is open, since the fills are too pale to. Only
		// the open tab has one, out of the flow, so opening a tab moves nothing. A border, since forced
		// colors mode drops backgrounds.
		selector(`${tab}${open}::after`, {
			content: '""',
			position: "absolute",
			insetInline: "@tabs.tab.padding-inline",
			insetBlockEnd: "0",
			borderBlockEnd: "@tabs.mark.size solid @tabs.mark.color",
			pointerEvents: "none",
		});
		selector(`.tabs.-variant-line ${list} > [data-slot="tab"]${open}::after`, {
			insetInline: "0",
			insetBlockEnd: "-1px",
		});
		selector(`${verticalTab}${open}::after`, {
			insetBlock: "@tabs.tab.padding-block",
			insetInline: "auto 0",
			borderBlockEnd: "0",
			borderInlineEnd: "@tabs.mark.size solid @tabs.mark.color",
		});
		selector(`${vertical}.-variant-line ${list} > [data-slot="tab"]${open}::after`, {
			insetBlock: "0",
			insetInline: "auto -1px",
		});

		// Outside the tab, past the mark, so the ring never covers it. In `manual`, a closed tab can
		// have focus, and people still have to see which one is open.
		selector(`${tab}:focus-visible, ${item} > [data-slot="panel"]:focus-visible`, {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
		});

		selector(`${tab} > [data-slot="leading"]`, {
			display: "inline-flex",
			flex: "none",
		});
		// An icon for some tabs and not for others leaves no gap.
		selector(`${tab} > [data-slot="leading"]:empty`, {
			display: "none",
		});
		selector(`${tab} > [data-slot="leading"] > svg`, {
			width: "@tabs.icon.size",
			height: "@tabs.icon.size",
		});

		selector('.tabs > [data-slot="panels"]', {
			minWidth: "0",
		});
		selector(`${item} > [data-slot="panel"]`, {
			borderRadius: "@tabs.panel.radius",
			overflowWrap: "break-word",
		});
		// Before the script runs, which then writes `hidden`. A closed panel shows once the address
		// points at it, or at something in it, so each tab's link opens its panel with no script.
		selector(`${item}[data-state="closed"]:not([hidden]):not(:has(:target))`, {
			display: "none",
		});
		// Where browsers can, it's hidden the way `until-found` hides it, as wide as its panel and with no
		// height, so nothing moves when the script starts.
		selector(`${item}[data-state="closed"]:not([hidden="until-found"]):not(:has(:target))`, {
			"@supports (content-visibility: hidden)": {
				display: "block",
				contentVisibility: "hidden",
			},
		});

		// Vertical tabs sit in a column beside their panel. With no room for both, the panel's share
		// wraps below, so the column ends up above it, and stays a column, as its keys say it is.
		selector(vertical, {
			flexWrap: "wrap",
			alignItems: "flex-start",
		});
		selector(`${vertical} ${list}`, {
			flex: "1 1 @tabs.list.width",
			flexFlow: "column nowrap",
		});
		selector(`${vertical}.-variant-line ${list}`, {
			borderBlockEnd: "0",
			borderInlineEnd: "1px solid @tabs.list.border-color",
		});
		selector(`${vertical} > [data-slot="panels"]`, {
			flex: "999 1 @tabs.panel.min-width",
		});

		// With a coarse pointer, tabs are as tall as a fingertip.
		selector(tab, {
			"@media (any-pointer: coarse)": {
				minHeight: `max(@tabs.tab.min-height, ${MIN_TOUCH_TARGET})`,
			},
		});

		// Forced colors mode would give every tab a link's color.
		selector(`${tab}, ${tab}:hover:not(${disabled}), ${tab}${open}`, {
			"@media (forced-colors: active)": {
				color: "CanvasText",
			},
		});
		selector(`${tab}${disabled}`, {
			"@media (forced-colors: active)": {
				color: "GrayText",
				opacity: "1",
			},
		});
		selector(`${tab}${open}::after`, {
			"@media (forced-colors: active)": {
				borderColor: "CanvasText",
			},
		});
		selector(`${tab}:focus-visible, ${item} > [data-slot="panel"]:focus-visible`, {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight",
			},
		});
	},
);
