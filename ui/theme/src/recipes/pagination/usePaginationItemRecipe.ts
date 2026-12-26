import type { VariantDeclarationsBlock } from "@styleframe/core";
import { createUseRecipe } from "@styleframe/theme";

import { sizeClasses, styleTarget } from "./paginationTarget";

/** What people do to an item, by the modifier that styles it. */
const STATES = ["hover", "focus", "active"] as const;

type Look = Record<string, string>;

/**
 * One look at rest, on hover, on focus and when pressed, in the light theme and the dark one. Each is
 * declared, since the color × variant pairs declare theirs, and the last declaration of a state wins.
 */
function steady(light: Look, dark: Look = light): VariantDeclarationsBlock {
	return {
		...light,
		"&:dark": dark,
		...Object.fromEntries(
			STATES.flatMap((state) => [
				[`&:${state}`, light],
				[`&:dark:${state}`, dark],
			]),
		),
	};
}

/** The current page: the text's color as its fill, and the color behind the text as its text. */
const filled = (background: string, color: string): Look => ({
	background,
	color,
	borderColor: background,
	textDecoration: "none",
});
const DARK_FILL = filled("@color.gray-900", "@color.white");
const LIGHT_FILL = filled("@color.white", "@color.gray-900");

type Pair = { match: Record<string, string>; css: VariantDeclarationsBlock };

/**
 * Finishes the color × variant pairs in three ways, in compounds that come after them:
 *
 * - An `<a>` item keeps its text color over Styleframe's global `a:hover`, in the pairs that change
 *   only the background on hover.
 * - The current page has one look per color, in every variant and state.
 * - A disabled item keeps its resting look under the pointer. It still takes the click, which would
 *   otherwise land on the page behind it and take focus away.
 */
function withStates(pairs: Array<Pair>): Array<Pair> {
	const rests = pairs.map(({ match, css }) => {
		const light = { background: "transparent", ...pick(css as Look), textDecoration: "none" };
		return { match, css, light, dark: { ...light, ...pick(css["&:dark"] as Look) } };
	});
	const hovers = rests.map(({ match, css, light, dark }) => ({
		match,
		css: {
			"&:hover": { ...textOf(light), ...pick(css["&:hover"] as Look) },
			"&:dark:hover": {
				...textOf(dark),
				...pick(css["&:hover"] as Look),
				...pick(css["&:dark:hover"] as Look),
			},
		},
	}));
	const current = [
		{ match: { color: "light", active: "true" }, css: steady(DARK_FILL) },
		{ match: { color: "dark", active: "true" }, css: steady(LIGHT_FILL) },
		{ match: { color: "neutral", active: "true" }, css: steady(DARK_FILL, LIGHT_FILL) },
	];
	const disabled = rests.map(({ match, light, dark }) => ({
		match: { ...match, active: "false", disabled: "true" },
		css: steady(light, dark),
	}));
	return [...pairs, ...hovers, ...current, ...disabled];
}

/** Only the text's color. */
function textOf({ color }: Look): Look {
	return color ? { color } : {};
}

/** The two declarations a state of a pair can change. */
function pick(css: Look = {}): Look {
	const { background, color } = css;
	return { ...(background && { background }), ...(color && { color }) };
}

/**
 * Pagination item recipe for individual page-number buttons.
 * Supports color (light, dark, neutral), variant (solid, outline, soft, subtle, ghost, link),
 * size (sm, md, lg), and active/disabled boolean axes.
 *
 * `active` is the current page, which swaps its text and its background in every variant. Set
 * `aria-current="page"` with it: forced colors mode drops the fill, and the look there reads the
 * attribute.
 *
 * Items are also used for prev/next/first/last controls — render them as the same item
 * with icon content (e.g., a chevron) beside its word. An icon with `data-slot="icon"` is
 * sized here, and mirrored in right-to-left languages.
 *
 * The least size of an item, its parts and the forced colors need selectors and media queries, so
 * they're declared in the `setup` callback.
 */
export const usePaginationItemRecipe = createUseRecipe(
	"pagination-item",
	{
		base: {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			fontWeight: "@font-weight.medium",
			fontSize: "@font-size.sm",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			borderColor: "transparent",
			borderRadius: "@border-radius.md",
			lineHeight: "@line-height.normal",
			paddingTop: "@0.5",
			paddingBottom: "@0.5",
			paddingLeft: "@0.75",
			paddingRight: "@0.75",
			cursor: "pointer",
			transitionProperty: "color, background-color, border-color",
			transitionTimingFunction: "@easing.ease-in-out",
			transitionDuration: "150ms",
			textDecoration: "none",
			"&:hover": { textDecoration: "none" },
			"&:focus": { textDecoration: "none" },
			"&:active": { textDecoration: "none" },
			whiteSpace: "nowrap",
			userSelect: "none",
			outline: "none",
			"&:focus-visible": {
				outlineWidth: "2px",
				outlineStyle: "solid",
				outlineColor: "@color.primary",
				outlineOffset: "2px",
			},
			"&:disabled": {
				cursor: "not-allowed",
				opacity: "0.75",
				pointerEvents: "none",
			},
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				solid: {},
				outline: {},
				soft: {},
				subtle: {},
				ghost: {
					background: "transparent",
				},
				link: {
					background: "transparent",
					borderColor: "transparent",
					borderWidth: "0",
				},
			},
			size: {
				sm: {
					fontSize: "@font-size.sm",
					paddingTop: "@0.375",
					paddingBottom: "@0.375",
					paddingLeft: "@0.625",
					paddingRight: "@0.625",
					gap: "@0.375",
					borderRadius: "@border-radius.md",
				},
				md: {
					fontSize: "@font-size.sm",
					paddingTop: "@0.5",
					paddingBottom: "@0.5",
					paddingLeft: "@0.75",
					paddingRight: "@0.75",
					gap: "@0.375",
					borderRadius: "@border-radius.md",
				},
				lg: {
					fontSize: "@font-size.md",
					paddingTop: "@0.625",
					paddingBottom: "@0.625",
					paddingLeft: "@0.875",
					paddingRight: "@0.875",
					gap: "@0.5",
					borderRadius: "@border-radius.md",
				},
			},
			active: {
				true: {
					fontWeight: "@font-weight.semibold",
				},
				false: {},
			},
			disabled: {
				true: {
					cursor: "not-allowed",
					opacity: "0.75",
				},
				false: {},
			},
		},
		compoundVariants: [
			...withStates([
				// Light color (fixed across themes — light-themed appearance, always)
				{
					match: { color: "light" as const, variant: "solid" as const },
					css: {
						background: "@color.white",
						color: "@color.text",
						borderColor: "@color.gray-200",
						"&:hover": { background: "@color.gray-100" },
						"&:focus": { background: "@color.gray-100" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							background: "@color.white",
							color: "@color.text-inverted",
							borderColor: "@color.gray-200",
						},
					},
				},
				{
					match: { color: "light" as const, variant: "outline" as const },
					css: {
						color: "@color.gray-900",
						borderColor: "@color.gray-300",
						"&:hover": { background: "@color.gray-100" },
						"&:focus": { background: "@color.gray-100" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							color: "@color.gray-900",
							borderColor: "@color.gray-300",
						},
					},
				},
				{
					match: { color: "light" as const, variant: "soft" as const },
					css: {
						background: "@color.gray-100",
						color: "@color.gray-700",
						"&:hover": { background: "@color.gray-150" },
						"&:focus": { background: "@color.gray-150" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							background: "@color.gray-100",
							color: "@color.gray-700",
						},
					},
				},
				{
					match: { color: "light" as const, variant: "subtle" as const },
					css: {
						background: "@color.gray-100",
						color: "@color.gray-700",
						borderColor: "@color.gray-300",
						"&:hover": { background: "@color.gray-150" },
						"&:focus": { background: "@color.gray-150" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							background: "@color.gray-100",
							color: "@color.gray-700",
							borderColor: "@color.gray-300",
						},
					},
				},
				{
					match: { color: "light" as const, variant: "ghost" as const },
					css: {
						color: "@color.text",
						"&:hover": { background: "@color.gray-100" },
						"&:focus": { background: "@color.gray-100" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							color: "@color.text-inverted",
						},
						"&:dark:hover": { background: "@color.gray-100" },
						"&:dark:focus": { background: "@color.gray-100" },
						"&:dark:active": { background: "@color.gray-200" },
					},
				},
				{
					match: { color: "light" as const, variant: "link" as const },
					css: {
						color: "@color.text",
						"&:hover": {
							color: "@color.gray-900",
							textDecoration: "underline",
							textUnderlineOffset: "4px",
						},
						"&:focus": {
							color: "@color.gray-900",
							textDecoration: "underline",
							textUnderlineOffset: "4px",
						},
						"&:active": {
							color: "@color.gray-900",
							textDecoration: "underline",
							textUnderlineOffset: "4px",
						},
						"&:dark": {
							color: "@color.text-inverted",
						},
						"&:dark:hover": { color: "@color.gray-900" },
						"&:dark:focus": { color: "@color.gray-900" },
						"&:dark:active": { color: "@color.gray-900" },
					},
				},

				// Dark color (fixed across themes — dark-themed appearance, always)
				{
					match: { color: "dark" as const, variant: "solid" as const },
					css: {
						background: "@color.gray-900",
						color: "@color.white",
						borderColor: "@color.gray-800",
						"&:hover": { background: "@color.gray-800", color: "@color.white" },
						"&:focus": { background: "@color.gray-800", color: "@color.white" },
						"&:active": { background: "@color.gray-750", color: "@color.white" },
						"&:dark": {
							background: "@color.gray-900",
							color: "@color.white",
							borderColor: "@color.gray-800",
						},
					},
				},
				{
					match: { color: "dark" as const, variant: "outline" as const },
					css: {
						color: "@color.gray-200",
						borderColor: "@color.gray-600",
						"&:hover": {
							background: "@color.gray-800",
							color: "@color.white",
						},
						"&:focus": {
							background: "@color.gray-800",
							color: "@color.white",
						},
						"&:active": {
							background: "@color.gray-750",
							color: "@color.white",
						},
						"&:dark": {
							color: "@color.gray-200",
							borderColor: "@color.gray-600",
						},
					},
				},
				{
					match: { color: "dark" as const, variant: "soft" as const },
					css: {
						background: "@color.gray-800",
						color: "@color.gray-300",
						"&:hover": { background: "@color.gray-750", color: "@color.gray-300" },
						"&:focus": { background: "@color.gray-750", color: "@color.gray-300" },
						"&:active": { background: "@color.gray-700", color: "@color.gray-300" },
						"&:dark": {
							background: "@color.gray-800",
							color: "@color.gray-300",
						},
					},
				},
				{
					match: { color: "dark" as const, variant: "subtle" as const },
					css: {
						background: "@color.gray-800",
						color: "@color.gray-300",
						borderColor: "@color.gray-600",
						"&:hover": { background: "@color.gray-750", color: "@color.gray-300" },
						"&:focus": { background: "@color.gray-750", color: "@color.gray-300" },
						"&:active": { background: "@color.gray-700", color: "@color.gray-300" },
						"&:dark": {
							background: "@color.gray-800",
							color: "@color.gray-300",
							borderColor: "@color.gray-600",
						},
					},
				},
				{
					match: { color: "dark" as const, variant: "ghost" as const },
					css: {
						color: "@color.gray-200",
						"&:hover": { background: "@color.gray-800", color: "@color.gray-200" },
						"&:focus": { background: "@color.gray-800", color: "@color.gray-200" },
						"&:active": { background: "@color.gray-750", color: "@color.gray-200" },
						"&:dark": {
							color: "@color.gray-200",
						},
						"&:dark:hover": { background: "@color.gray-800" },
						"&:dark:focus": { background: "@color.gray-800" },
						"&:dark:active": { background: "@color.gray-750" },
					},
				},
				{
					match: { color: "dark" as const, variant: "link" as const },
					css: {
						color: "@color.gray-200",
						"&:hover": {
							color: "@color.white",
							textDecoration: "underline",
							textUnderlineOffset: "4px",
						},
						"&:focus": {
							color: "@color.white",
							textDecoration: "underline",
							textUnderlineOffset: "4px",
						},
						"&:active": {
							color: "@color.white",
							textDecoration: "underline",
							textUnderlineOffset: "4px",
						},
						"&:dark": {
							color: "@color.gray-200",
						},
						"&:dark:hover": { color: "@color.white" },
						"&:dark:focus": { color: "@color.white" },
						"&:dark:active": { color: "@color.white" },
					},
				},

				// Neutral color (adaptive: light in light mode, dark in dark mode)
				{
					match: { color: "neutral" as const, variant: "solid" as const },
					css: {
						background: "@color.white",
						color: "@color.text",
						borderColor: "@color.gray-200",
						"&:hover": { background: "@color.gray-100" },
						"&:focus": { background: "@color.gray-100" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							background: "@color.gray-900",
							color: "@color.white",
							borderColor: "@color.gray-800",
						},
						"&:dark:hover": {
							background: "@color.gray-800",
							color: "@color.white",
						},
						"&:dark:focus": {
							background: "@color.gray-800",
							color: "@color.white",
						},
						"&:dark:active": {
							background: "@color.gray-750",
							color: "@color.white",
						},
					},
				},
				{
					match: { color: "neutral" as const, variant: "outline" as const },
					css: {
						color: "@color.gray-900",
						borderColor: "@color.gray-300",
						"&:hover": { background: "@color.gray-100" },
						"&:focus": { background: "@color.gray-100" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							color: "@color.gray-200",
							borderColor: "@color.gray-600",
						},
						"&:dark:hover": {
							background: "@color.gray-800",
							color: "@color.white",
						},
						"&:dark:focus": {
							background: "@color.gray-800",
							color: "@color.white",
						},
						"&:dark:active": {
							background: "@color.gray-750",
							color: "@color.white",
						},
					},
				},
				{
					match: { color: "neutral" as const, variant: "soft" as const },
					css: {
						background: "@color.gray-100",
						color: "@color.gray-700",
						"&:hover": { background: "@color.gray-150" },
						"&:focus": { background: "@color.gray-150" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							background: "@color.gray-800",
							color: "@color.gray-300",
						},
						"&:dark:hover": {
							background: "@color.gray-750",
							color: "@color.gray-300",
						},
						"&:dark:focus": {
							background: "@color.gray-750",
							color: "@color.gray-300",
						},
						"&:dark:active": {
							background: "@color.gray-700",
							color: "@color.gray-300",
						},
					},
				},
				{
					match: { color: "neutral" as const, variant: "subtle" as const },
					css: {
						background: "@color.gray-100",
						color: "@color.gray-700",
						borderColor: "@color.gray-300",
						"&:hover": { background: "@color.gray-150" },
						"&:focus": { background: "@color.gray-150" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							background: "@color.gray-800",
							color: "@color.gray-300",
							borderColor: "@color.gray-600",
						},
						"&:dark:hover": {
							background: "@color.gray-750",
							color: "@color.gray-300",
						},
						"&:dark:focus": {
							background: "@color.gray-750",
							color: "@color.gray-300",
						},
						"&:dark:active": {
							background: "@color.gray-700",
							color: "@color.gray-300",
						},
					},
				},
				{
					match: { color: "neutral" as const, variant: "ghost" as const },
					css: {
						color: "@color.text",
						"&:hover": { background: "@color.gray-100" },
						"&:focus": { background: "@color.gray-100" },
						"&:active": { background: "@color.gray-200" },
						"&:dark": {
							color: "@color.gray-200",
						},
						"&:dark:hover": {
							background: "@color.gray-800",
							color: "@color.gray-200",
						},
						"&:dark:focus": {
							background: "@color.gray-800",
							color: "@color.gray-200",
						},
						"&:dark:active": {
							background: "@color.gray-750",
							color: "@color.gray-200",
						},
					},
				},
				{
					match: { color: "neutral" as const, variant: "link" as const },
					css: {
						color: "@color.text",
						"&:hover": {
							color: "@color.gray-900",
							textDecoration: "underline",
							textUnderlineOffset: "4px",
						},
						"&:focus": {
							color: "@color.gray-900",
							textDecoration: "underline",
							textUnderlineOffset: "4px",
						},
						"&:active": {
							color: "@color.gray-900",
							textDecoration: "underline",
							textUnderlineOffset: "4px",
						},
						"&:dark": {
							color: "@color.gray-200",
						},
						"&:dark:hover": { color: "@color.white" },
						"&:dark:focus": { color: "@color.white" },
						"&:dark:active": { color: "@color.white" },
					},
				},
			]),
			...sizeClasses,
		],
		defaultVariants: {
			color: "neutral",
			variant: "ghost",
			size: "md",
			active: "false",
			disabled: "false",
		},
	},
	(s) => {
		const { selector } = s;

		styleTarget(s, ".pagination-item");
		// Every digit is as wide as the next, so a page is as wide as any other with as many digits.
		selector(".pagination-item", { boxSizing: "border-box", fontVariantNumeric: "tabular-nums" });
		// A page is as wide as its size asks, so its number needs little room around it. With the
		// recipe's own padding, 10 would be wider than 9, and Next would move.
		selector('.pagination-item[data-kind="page"]', { paddingInline: "0.25rem" });

		// The Link and the Button put what's inside them in a part of their own.
		selector('.pagination-item > [data-slot="label"]', {
			display: "inline-flex",
			alignItems: "center",
			gap: "inherit",
		});
		selector('.pagination-item [data-slot="icon"]', {
			flexShrink: "0",
			width: "1.25em",
			height: "1.25em",
		});
		selector('.pagination-item [data-slot="icon"]:dir(rtl)', { scale: "-1 1" });

		// Forced colors mode drops every fill and draws every border, so the current page takes a pair of
		// system colors. They're set here, so it opts out, or the browser would put a backplate behind the
		// number. `!important` puts one rule over every color, variant and state.
		selector('.pagination-item[aria-current="page"]', {
			"@media (forced-colors: active)": {
				forcedColorAdjust: "none",
				background: "Highlight !important",
				color: "HighlightText !important",
				borderColor: "Highlight !important",
			},
		});
		selector('.pagination-item:is(:disabled, [aria-disabled="true"])', {
			"@media (forced-colors: active)": {
				color: "GrayText !important",
				borderColor: "GrayText !important",
				opacity: "1 !important",
			},
		});
		selector(".pagination-item:focus-visible", {
			"@media (forced-colors: active)": { outlineColor: "Highlight !important" },
		});
	},
);
