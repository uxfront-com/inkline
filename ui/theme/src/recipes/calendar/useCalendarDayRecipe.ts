import { createUseRecipe } from "@styleframe/theme";

import {
	calendarVariants,
	cssColor,
	MARK_SIZE,
	middleColors,
	pickedColors,
	pickedShadow,
	TODAY_BAR,
	todayColor,
} from "./calendarLook";
import type { CalendarVariant } from "./calendarLook";

/**
 * The fill of the selected day and of a range's two ends. Hovering keeps it. The
 * marks are inset shadows, so the borderless cell never shifts.
 */
const selectionFill = (variant: CalendarVariant) => {
	const { light, dark } = pickedColors[variant];
	return {
		background: light.background,
		color: light.color,
		boxShadow: pickedShadow(variant, light),
		"&:hover": { background: light.background },
		"&:dark": {
			background: dark.background,
			color: dark.color,
			boxShadow: pickedShadow(variant, dark),
		},
		"&:dark:hover": { background: dark.background },
	};
};

/** The number's color where the day is also today or outside the month, which set their own. */
const selectionText = (variant: CalendarVariant) => {
	const { light, dark } = pickedColors[variant];
	return { color: light.color, "&:dark": { color: dark.color } };
};

/** The two lines that join a range up. */
const rangeLines = (token: string) =>
	`inset 0 ${MARK_SIZE} 0 ${cssColor(token)}, inset 0 -${MARK_SIZE} 0 ${cssColor(token)}`;

/**
 * Calendar day-cell recipe — the interactive `<button>` rendered for each day.
 *
 * Sizing is inherited, not owned: the cell reads `--calendar-cell-size` and
 * `--calendar-cell-font-size` (set per size by {@link useCalendarRecipe} on the
 * `.calendar` root) so a single `calendar({ size })` drives every cell. The fallbacks
 * keep a standalone cell usable. `aspect-ratio: 1 / 1` plus `min-width`/`min-height`
 * keep the cell square while letting it grow to fit content (e.g. a price label on a
 * booked date); override `--calendar-cell-size` for a fully custom size.
 *
 * State axes mirror react-day-picker modifiers and are independent booleans, except
 * `range` (none | start | middle | end) which is positional. `booked` is intentionally
 * distinct from `disabled`: a reserved/unavailable day is struck through and muted but
 * not dimmed away. The `variant` axis (solid | outline | soft | subtle) restyles the
 * active selection — the selected day and range endpoints — via compound variants.
 * Each state has a mark with 3:1 that isn't color alone: today a bar under its
 * number, the selection a fill, a ring or a thick edge, and a range's middle two lines.
 * The `type` axis (day | month | year) reuses the same cell for month/year picker
 * views, where cells render as column-filling pills instead of squares.
 */
export const useCalendarDayRecipe = createUseRecipe(
	"calendar-day",
	{
		base: {
			display: "inline-flex",
			flexDirection: "column",
			alignItems: "center",
			justifyContent: "center",
			gap: "@0.125",
			aspectRatio: "1 / 1",
			minWidth: "var(--calendar-cell-size, calc(var(--spacing) * 2.25))",
			minHeight: "var(--calendar-cell-size, calc(var(--spacing) * 2.25))",
			padding: "@0.25",
			fontSize: "var(--calendar-cell-font-size, 0.875rem)",
			fontWeight: "@font-weight.normal",
			lineHeight: "1",
			color: "@color.text",
			background: "transparent",
			borderStyle: "none",
			borderRadius: "@border-radius.md",
			cursor: "pointer",
			userSelect: "none",
			outline: "none",
			transitionProperty: "color, background-color",
			transitionTimingFunction: "@easing.ease-in-out",
			transitionDuration: "150ms",
			"&:hover": { background: "@color.gray-100" },
			"&:dark:hover": { background: "@color.gray-800" },
			"&:focus-visible": {
				outlineWidth: "2px",
				outlineStyle: "solid",
				outlineColor: "@color.primary",
				outlineOffset: "2px",
			},
		},
		variants: {
			// What period the cell represents. Month/year picker cells are pills:
			// they keep the cascaded cell height but stretch to their grid column
			// instead of staying square.
			type: {
				day: {},
				month: {
					aspectRatio: "auto",
					minWidth: "auto",
					paddingLeft: "@0.5",
					paddingRight: "@0.5",
				},
				year: {
					aspectRatio: "auto",
					minWidth: "auto",
					paddingLeft: "@0.5",
					paddingRight: "@0.5",
				},
			},
			variant: {
				solid: {},
				outline: {},
				soft: {},
				subtle: {},
			},
			selected: {
				true: {
					fontWeight: "@font-weight.medium",
				},
				false: {},
			},
			today: {
				true: {
					color: todayColor.light,
					fontWeight: "@font-weight.semibold",
					"&:dark": { color: todayColor.dark },
				},
				false: {},
			},
			outside: {
				true: {
					color: "@color.text-weakest",
				},
				false: {},
			},
			disabled: {
				true: {
					color: "@color.text-weakest",
					cursor: "not-allowed",
					pointerEvents: "none",
					opacity: "0.5",
					"&:hover": { background: "transparent" },
				},
				false: {},
			},
			booked: {
				true: {
					color: "@color.text-weak",
					textDecoration: "line-through",
					cursor: "not-allowed",
					background: "@color.gray-50",
					"&:hover": { background: "@color.gray-50" },
					"&:dark": { background: "@color.gray-800" },
					"&:dark:hover": { background: "@color.gray-800" },
				},
				false: {},
			},
			range: {
				none: {},
				start: {
					borderRadiusEnd: "0",
				},
				middle: {
					background: middleColors.light.background,
					color: middleColors.light.color,
					borderRadius: "0",
					boxShadow: rangeLines(middleColors.light.mark),
					"&:hover": { background: middleColors.light.background },
					"&:dark": {
						background: middleColors.dark.background,
						color: middleColors.dark.color,
						boxShadow: rangeLines(middleColors.dark.mark),
					},
					"&:dark:hover": { background: middleColors.dark.background },
				},
				end: {
					borderRadiusStart: "0",
				},
			},
		},
		compoundVariants: [
			...calendarVariants.flatMap((variant) => [
				// The selected day and both ends of a range.
				{ match: { variant, selected: "true" as const }, css: selectionFill(variant) },
				{ match: { variant, range: "start" as const }, css: selectionFill(variant) },
				{ match: { variant, range: "end" as const }, css: selectionFill(variant) },
				// Keep the selected text legible over the today and outside-month colors.
				{
					match: { variant, selected: "true" as const, today: "true" as const },
					css: selectionText(variant),
				},
				{
					match: { variant, selected: "true" as const, outside: "true" as const },
					css: selectionText(variant),
				},
			]),
			// Marker classes, for the pseudo-element and the forced colors below.
			{ match: { today: "true" as const }, className: "-today" },
			{ match: { selected: "true" as const }, className: "-picked" },
			{ match: { range: "start" as const }, className: "-picked" },
			{ match: { range: "middle" as const }, className: "-in-range" },
			{ match: { range: "end" as const }, className: "-picked" },
		],
		defaultVariants: {
			type: "day",
			variant: "solid",
			selected: "false",
			today: "false",
			outside: "false",
			disabled: "false",
			booked: "false",
			range: "none",
		},
	},
	({ selector }) => {
		// Today's bar takes the number's color, so it shows on a filled day too, and
		// it's a border, which forced colors keep.
		selector(".calendar-day.-today", { position: "relative" });
		selector(".calendar-day.-today::after", TODAY_BAR);

		// Forced colors mode drops every fill and shadow. The utilities are as specific
		// as one class, so these two win.
		selector(".calendar-day.-in-range", {
			"@media (forced-colors: active)": {
				borderBlock: `${MARK_SIZE} solid Highlight`,
			},
		});
		selector(".calendar-day.-picked, .calendar-day.-picked:hover", {
			"@media (forced-colors: active)": {
				forcedColorAdjust: "none",
				background: "Highlight",
				color: "HighlightText",
			},
		});
	},
);
