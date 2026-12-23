import { createUseRecipe } from "@styleframe/theme";

import {
	calendarSizes,
	calendarVariants,
	DARK,
	MARK_SIZE,
	middleColors,
	pickedColors,
	pickedShadow,
	TODAY_BAR,
	todayColor,
} from "./calendarLook";
import type { CalendarSize } from "./calendarLook";

/** The smallest press WCAG 2.5.8 allows, and the size a finger needs on a touch screen. */
const MIN_TARGET = "1.5rem";
const MIN_TOUCH_TARGET = "2.75rem";
const COARSE = "@media (any-pointer: coarse)";
const FORCED_COLORS = "@media (forced-colors: active)";
/** Between two weeks, so the lines of two rows of a range don't run into each other. */
const WEEK_GAP = "2px";

/** The calendar's two borders. `@border-width.thin` is a keyword, and `calc()` takes only lengths. */
const BORDERS = "2px";

/** As wide as this many days, inside the calendar's own padding and border. */
const wide = (days: number, more = "") =>
	`calc(${days} * @calendar.day.size + 2 * @calendar.padding + ${BORDERS}${more})`;

const spacing = (multiple: number) => `calc(@spacing * ${multiple})`;

/** What each size sets, by the tokens' names without `calendar.`. */
const partSizes: Record<CalendarSize, Record<string, string>> = {
	sm: {
		padding: spacing(0.625),
		"font-size": "@font-size.sm",
		"control.size": "2rem",
		"icon.size": "1rem",
		"weekday.font-size": "@font-size.xs",
		"weekday.height": "1.5rem",
		"message.font-size": "@font-size.xs",
	},
	md: {
		padding: spacing(0.75),
		"font-size": "@font-size.sm",
		"control.size": "2.25rem",
		"icon.size": "1rem",
		"weekday.font-size": "@font-size.xs",
		"weekday.height": "1.5rem",
		"message.font-size": "@font-size.xs",
	},
	lg: {
		padding: spacing(0.875),
		"font-size": "@font-size.md",
		"control.size": "2.5rem",
		"icon.size": "1.25rem",
		"weekday.font-size": "@font-size.sm",
		"weekday.height": "1.75rem",
		"message.font-size": "@font-size.sm",
	},
};

/**
 * Calendar root recipe — the surface that wraps the header, day grid, optional
 * presets sidebar and footer. A calendar styles *parts and states*; the date logic
 * (selection, ranges, navigation, time) is the consumer's (e.g. react-day-picker or
 * `@internationalized/date`).
 *
 * `size` is the single source of truth for density: each value sets the
 * `--calendar-cell-size` and `--calendar-cell-font-size` custom properties on the root,
 * which cascade to {@link useCalendarDayRecipe} cells, week numbers and weekday labels.
 * Override `--calendar-cell-size` directly for a fully custom cell size. Because custom
 * properties and grid layout aren't expressible as utility declarations, the per-size
 * variables and all structural parts are emitted as raw selectors in `setup`, bridged to
 * the `size` axis via the `-size-*` marker classes (the same pattern as the textarea
 * `resize` axis).
 *
 * It also styles the parts `ICalendar` renders, by their `data-slot`: the `header` with
 * its buttons and selects, the `months` with each `title` and `grid`, and the `message`.
 * That's what `variant` is for: how a picked day is drawn, as on the day recipe. Their
 * look goes through the Open Components Calendar's 18 tokens, from `--calendar--gap` to
 * `--calendar--day--unavailable--color`, and five more: `--calendar--padding`,
 * `--calendar--day--selected--box-shadow`, `--calendar--day--in-range--color`,
 * `--calendar--day--today--color` and `--calendar--day--booked--color`. Each is set at
 * zero specificity, so one class of yours that sets one wins. `--calendar--day--size`
 * starts from `--calendar-cell-size`, so both kinds of markup share one density.
 *
 * Structural parts of your own markup (referenced by class name; see the docs anatomy table):
 * `.calendar-months`, `.calendar-body`, `.calendar-caption`, `.calendar-caption-label`,
 * `.calendar-caption-dropdowns`, `.calendar-nav`, `.calendar-grid` (+ `.-week-numbers`),
 * `.calendar-weekdays`, `.calendar-weekday`, `.calendar-week`, `.calendar-week-number`,
 * `.calendar-day-spacer`, `.calendar-presets`, `.calendar-footer`. Nav/preset buttons
 * reuse the `button` recipe,
 * time fields the `input` recipe, and month/year selects the `select` recipe.
 */
export const useCalendarRecipe = createUseRecipe(
	"calendar",
	{
		base: {
			display: "inline-flex",
			flexDirection: "column",
			gap: "@0.5",
			padding: "@0.75",
			background: "@color.white",
			color: "@color.text",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			borderColor: "@color.gray-200",
			borderRadius: "@border-radius.lg",
			fontSize: "@font-size.sm",
			lineHeight: "@line-height.normal",
			"&:dark": {
				background: "@color.gray-900",
				borderColor: "@color.gray-800",
			},
		},
		variants: {
			size: {
				sm: { gap: "@0.25", padding: "@0.625" },
				md: { gap: "@0.5", padding: "@0.75" },
				lg: { gap: "@0.625", padding: "@0.875" },
			},
			variant: {
				solid: {},
				outline: {},
				soft: {},
				subtle: {},
			},
		},
		// Bridge each size to a stable marker class so `setup` can attach the per-size
		// `--calendar-cell-size` / `--calendar-cell-font-size` custom properties.
		compoundVariants: [
			{ match: { size: "sm" }, className: "-size-sm" },
			{ match: { size: "md" }, className: "-size-md" },
			{ match: { size: "lg" }, className: "-size-lg" },
			...calendarVariants.map((variant) => ({
				match: { variant },
				className: `-variant-${variant}`,
			})),
		],
		defaultVariants: {
			size: "md",
			variant: "solid",
		},
	},
	(s) => {
		const { selector, variable, ref, css } = s;

		// Per-size cell dimensions + typography, cascaded via custom properties.
		const sizes = [
			["sm", 2, "font-size.sm"],
			["md", 2.25, "font-size.sm"],
			["lg", 2.5, "font-size.md"],
		] as const;
		// `:where()` keeps these at zero specificity so a consumer can override
		// `--calendar-cell-size` with any single class on the calendar element.
		for (const [key, multiplier, font] of sizes) {
			selector(`:where(.calendar.-size-${key})`, {
				"--calendar-cell-size": css`calc(${ref("spacing")} * ${multiplier})`,
				"--calendar-cell-font-size": ref(font),
			});
		}

		const cellSize = "var(--calendar-cell-size, calc(var(--spacing) * 2.25))";

		// Dual-month wrapper and the presets-beside-calendar body layout.
		selector(".calendar-months", {
			display: "flex",
			flexWrap: "wrap",
			gap: css`calc(${ref("spacing")} * 1)`,
		});
		selector(".calendar-body", {
			display: "flex",
			alignItems: "flex-start",
			gap: css`calc(${ref("spacing")} * 1)`,
		});
		// A single month column (caption + grid + footer); repeats inside
		// `.calendar-months` for multi-month layouts.
		selector(".calendar-month", {
			display: "flex",
			flexDirection: "column",
			gap: css`calc(${ref("spacing")} * 0.5)`,
		});

		// Header: navigation + month/year label or dropdown selects.
		selector(".calendar-caption", {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: css`calc(${ref("spacing")} * 0.5)`,
		});
		selector(".calendar-caption-label", {
			fontWeight: "600",
			fontSize: "var(--calendar-cell-font-size, 0.875rem)",
		});
		selector(".calendar-caption-dropdowns", {
			display: "flex",
			gap: css`calc(${ref("spacing")} * 0.25)`,
		});
		// Baseline styling for native month/year selects dropped into the slot;
		// replace with the Select recipe for full theming.
		selector(".calendar-caption-dropdowns select", {
			fontFamily: "inherit",
			fontSize: "var(--calendar-cell-font-size, 0.875rem)",
			fontWeight: "500",
			color: ref("color.text"),
			background: "transparent",
			border: css`1px solid ${ref("color.gray-300")}`,
			borderRadius: ref("border-radius.md"),
			padding: css`calc(${ref("spacing")} * 0.25) calc(${ref("spacing")} * 0.375)`,
		});
		selector(".calendar-nav", {
			display: "flex",
			alignItems: "center",
			gap: css`calc(${ref("spacing")} * 0.25)`,
		});

		// Day grid: 7 equal, square-floored columns (8 with a leading week-number
		// column). Rows are spaced apart so stacked range bands don't merge; cells
		// stay flush horizontally to keep the range band continuous.
		selector(".calendar-grid", {
			display: "grid",
			gridTemplateColumns: `repeat(7, minmax(${cellSize}, 1fr))`,
			rowGap: css`calc(${ref("spacing")} * 0.125)`,
		});
		selector(".calendar-grid.-week-numbers", {
			gridTemplateColumns: `auto repeat(7, minmax(${cellSize}, 1fr))`,
		});
		// Month / year picker views: 4 equal columns of period pills, floored to
		// the day grid's width (7 cells) so switching views keeps the same footprint.
		selector(".calendar-grid.-months", {
			gridTemplateColumns: "repeat(4, 1fr)",
			columnGap: css`calc(${ref("spacing")} * 0.25)`,
			minWidth: `calc(${cellSize} * 7)`,
		});
		selector(".calendar-grid.-years", {
			gridTemplateColumns: "repeat(4, 1fr)",
			columnGap: css`calc(${ref("spacing")} * 0.25)`,
			minWidth: `calc(${cellSize} * 7)`,
		});

		// Weekday header row and labels.
		selector(".calendar-weekdays", { display: "contents" });
		selector(".calendar-weekday", {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			minHeight: cellSize,
			fontSize: "var(--calendar-cell-font-size, 0.875rem)",
			fontWeight: "500",
			color: ref("color.text-weak"),
		});

		// Week rows and the optional leading week-number cell.
		selector(".calendar-week", { display: "contents" });
		// Invisible stand-in for a hidden outside-month day — keeps the grid
		// aligned when side-by-side months show exactly one month each.
		selector(".calendar-day-spacer", {
			minWidth: cellSize,
			minHeight: cellSize,
		});
		selector(".calendar-week-number", {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			minWidth: cellSize,
			minHeight: cellSize,
			fontSize: "0.75rem",
			color: ref("color.text-weakest"),
		});

		// Presets sidebar (buttons reuse the button recipe).
		selector(".calendar-presets", {
			display: "flex",
			flexDirection: "column",
			gap: css`calc(${ref("spacing")} * 0.25)`,
			minWidth: css`calc(${ref("spacing")} * 8)`,
			paddingInlineEnd: css`calc(${ref("spacing")} * 0.75)`,
			borderInlineEnd: css`1px solid ${ref("color.gray-200")}`,
		});

		// Footer (time-picker fields reuse the input recipe).
		selector(".calendar-footer", {
			display: "flex",
			alignItems: "center",
			gap: css`calc(${ref("spacing")} * 0.5)`,
			paddingTop: css`calc(${ref("spacing")} * 0.5)`,
			borderTop: css`1px solid ${ref("color.gray-200")}`,
		});

		// ---------------------------------------------------------------------------
		// The parts `ICalendar` renders

		// Projects that replace the default colors may not define `color.focus`, so the ring falls
		// back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";

		const light = pickedColors.solid.light;
		const defaults: Record<string, string> = {
			...partSizes.md,
			// Between two months.
			gap: "1.5rem",
			"weekday.color": "@color.text-weak",
			"message.color": "@color.text-weak",
			// A day's height, and the width it starts from. A narrow screen makes it narrower.
			"day.size": cellSize,
			"day.radius": "@border-radius.md",
			"day.hover.background": "@color.gray-100",
			"day.selected.background": light.background,
			"day.selected.color": light.color,
			"day.selected.box-shadow": pickedShadow("solid", light),
			"day.in-range.background": middleColors.light.background,
			"day.in-range.color": middleColors.light.color,
			"day.in-range.border-color": middleColors.light.mark,
			"day.today.color": todayColor.light,
			"day.today.size": MARK_SIZE,
			"day.unavailable.color": "@color.text-weakest",
			"day.booked.color": "@color.text-weak",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`calendar.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `calendar.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(target, ({ variable: assign }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`useCalendarRecipe: no \`calendar.${name}\` token to set.`);
					}
					assign(token, value);
				}
			});

		// Every token on every Calendar, so its day size reads its own `--calendar-cell-size`.
		set(":where(.calendar)", defaults);
		for (const size of calendarSizes) {
			set(`:where(.calendar.-size-${size})`, partSizes[size]);
		}
		// With a finger, days and buttons grow to 44px, or as wide as a seventh of the room there is.
		selector(":where(.calendar[class])", {
			[COARSE]: {
				"--calendar--control--size": MIN_TOUCH_TARGET,
				"--calendar--day--size": `max(${cellSize}, ${MIN_TOUCH_TARGET})`,
			},
		});
		set(`:where(${DARK} .calendar)`, {
			"day.hover.background": "@color.gray-800",
			"day.in-range.background": middleColors.dark.background,
			"day.in-range.color": middleColors.dark.color,
			"day.in-range.border-color": middleColors.dark.mark,
			"day.today.color": todayColor.dark,
		});
		for (const variant of calendarVariants) {
			for (const [theme, colors] of [
				["", pickedColors[variant].light],
				[`${DARK} `, pickedColors[variant].dark],
			] as const) {
				set(`:where(${theme}.calendar.-variant-${variant})`, {
					"day.selected.background": colors.background,
					"day.selected.color": colors.color,
					"day.selected.box-shadow": pickedShadow(variant, colors),
				});
			}
		}

		const root = '.calendar:has(> [data-slot="months"])';
		const header = '.calendar > [data-slot="header"]';
		const button = `${header} > button`;
		const select = `${header} > select`;
		const withSelects = '.calendar:has(> [data-slot="header"] > select)';
		const month = '.calendar [data-slot="month"]';
		const cell = '.calendar [data-slot="cell"]';
		const day = '.calendar [data-slot="day"]';
		const picked = `${cell}[aria-selected="true"]:not([data-range="middle"]) > [data-slot="day"]`;
		const middle = `${cell}[data-range="middle"] > [data-slot="day"]`;
		const unavailable = '[aria-disabled="true"]';
		const readonly = '.calendar [aria-readonly="true"] [data-slot="day"]';

		// The header sits over the row of titles, so its two buttons are at the row's ends.
		selector(root, {
			display: "inline-grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			gap: "0",
			boxSizing: "border-box",
			width: wide(7),
			maxWidth: "100%",
			padding: "@calendar.padding",
			fontSize: "@calendar.font-size",
		});
		selector(`${root}:has([data-slot="month"] + [data-slot="month"])`, {
			width: wide(14, " + @calendar.gap"),
		});

		selector(header, {
			zIndex: "1",
			gridArea: "1 / 1",
			alignSelf: "start",
			display: "flex",
			alignItems: "center",
			gap: spacing(0.25),
			// Between its buttons, the title under it stays selectable.
			pointerEvents: "none",
		});
		selector(`${header} > *`, { pointerEvents: "auto" });
		selector(button, {
			display: "inline-flex",
			flex: "none",
			alignItems: "center",
			justifyContent: "center",
			width: "@calendar.control.size",
			height: "@calendar.control.size",
			padding: "0",
			border: "0",
			borderRadius: "@calendar.day.radius",
			background: "transparent",
			color: "inherit",
			cursor: "pointer",
			// No delay or double-tap zoom on a tap.
			touchAction: "manipulation",
		});
		selector(`${header} > [data-slot="next"]`, { marginInlineStart: "auto" });
		selector(`${button}${unavailable}`, {
			color: "@calendar.day.unavailable.color",
			cursor: "not-allowed",
		});
		selector(`${button} > svg`, {
			width: "@calendar.icon.size",
			height: "@calendar.icon.size",
		});
		selector(`${button} > svg:dir(rtl)`, { scale: "-1 1" });

		// With the selects, the header is a row of its own. With no room for it all, the next button
		// goes on a line below, and no month or year is cut off.
		selector(`${withSelects} > [data-slot="header"]`, { flexWrap: "wrap" });
		selector(select, {
			// The reset takes the arrow away, and without it a select looks like a text field.
			appearance: "auto",
			boxSizing: "border-box",
			flex: "1 1 auto",
			minWidth: "0",
			minHeight: "@calendar.control.size",
			paddingInline: spacing(0.25),
			border: "@border-width.thin @border-style.solid @color.text-weakest",
			borderRadius: "@calendar.day.radius",
			// The list of options takes it too, where the browser draws the page's colors there.
			background: "@color.white",
			color: "inherit",
			font: "inherit",
			// Below 16px, Safari on iOS zooms in when a select takes focus.
			[COARSE]: { fontSize: "max(1rem, 16px)" },
		});
		selector(`${DARK} ${select}`, { background: "@color.gray-900" });

		// Side by side while there's room for two months, and stacked when there isn't.
		selector('.calendar > [data-slot="months"]', {
			gridArea: "1 / 1",
			display: "grid",
			gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 7 * @calendar.day.size), 1fr))",
			gap: "@calendar.gap",
		});
		selector(`${withSelects} > [data-slot="months"]`, {
			gridArea: "2 / 1",
			marginBlockStart: spacing(0.5),
		});
		// Room for the title, the weekday names and six weeks, the most a month has. So turning to
		// another month moves nothing, and neither does the script, which fills in an empty one.
		const weeks = `6 * (@calendar.day.size + ${WEEK_GAP})`;
		selector(month, {
			minWidth: "0",
			minHeight: `calc(@calendar.control.size + @calendar.weekday.height + ${weeks})`,
		});
		selector('.calendar [data-slot="title"]', {
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			minHeight: "@calendar.control.size",
			paddingInline: "@calendar.control.size",
			fontWeight: "@font-weight.semibold",
			textAlign: "center",
		});
		// With one month, the selects say which it is.
		selector(`${withSelects} [data-slot="month"]:only-child`, {
			minHeight: `calc(@calendar.weekday.height + ${weeks})`,
		});
		selector(`${withSelects} [data-slot="month"]:only-child > [data-slot="title"]`, {
			display: "none",
		});

		// The grid keeps a table's own layout. With `display: contents` or a grid on its rows, some
		// browsers no longer say it's a table.
		selector('.calendar [data-slot="grid"]', {
			width: "100%",
			margin: "0",
			border: "0",
			borderCollapse: "collapse",
			tableLayout: "fixed",
		});
		selector('.calendar [data-slot="weekday"]', {
			height: "@calendar.weekday.height",
			padding: "0",
			border: "0",
			color: "@calendar.weekday.color",
			fontSize: "@calendar.weekday.font-size",
			fontWeight: "@font-weight.medium",
			textAlign: "center",
		});
		selector(cell, {
			padding: "0",
			paddingBlockEnd: WEEK_GAP,
			border: "0",
		});

		// A min-height and no height, so larger text grows a day and nothing is cut off.
		selector(day, {
			position: "relative",
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			width: "100%",
			minWidth: MIN_TARGET,
			minHeight: "@calendar.day.size",
			margin: "0",
			padding: "0",
			border: "0 solid transparent",
			borderRadius: "@calendar.day.radius",
			background: "transparent",
			color: "inherit",
			font: "inherit",
			fontVariantNumeric: "tabular-nums",
			cursor: "pointer",
			touchAction: "manipulation",
		});
		selector(`${day}:hover:not(${unavailable}), ${button}:hover:not(${unavailable})`, {
			"@media (hover: hover)": { background: "@calendar.day.hover.background" },
		});
		// There's nothing to pick, so nothing looks like it can be.
		selector(`${readonly}, ${readonly}:hover:not(${unavailable})`, {
			background: "transparent",
			cursor: "default",
		});

		selector(`${cell}[aria-current="date"] > [data-slot="day"]`, {
			color: "@calendar.day.today.color",
			fontWeight: "@font-weight.semibold",
		});
		selector(`${cell}[aria-current="date"] > [data-slot="day"]::after`, {
			...TODAY_BAR,
			borderBlockEndWidth: "@calendar.day.today.size",
		});

		// An unavailable day is faded and struck through. A booked one has a dashed frame too, and
		// isn't faded, since it's a real date someone else has.
		selector(`${day}${unavailable}`, {
			color: "@calendar.day.unavailable.color",
			textDecoration: "line-through",
			cursor: "not-allowed",
		});
		selector(`${day}[data-booked]${unavailable}`, { color: "@calendar.day.booked.color" });
		selector(`${day}[data-booked]::before`, {
			content: '""',
			position: "absolute",
			inset: "0.1875rem",
			border: "1px dashed currentColor",
			borderRadius: "inherit",
			pointerEvents: "none",
		});

		// The middle of a range, then its ends and a single picked day. The selectors repeat a class
		// that's always there, so they win over hovered, unavailable and read-only days.
		selector(`.calendar${middle}, .calendar${middle}:hover`, {
			borderBlock: `${MARK_SIZE} solid @calendar.day.in-range.border-color`,
			borderRadius: "0",
			background: "@calendar.day.in-range.background",
			color: "@calendar.day.in-range.color",
		});
		selector(`.calendar${picked}, .calendar${picked}:hover`, {
			background: "@calendar.day.selected.background",
			color: "@calendar.day.selected.color",
			boxShadow: "@calendar.day.selected.box-shadow",
			fontWeight: "@font-weight.medium",
		});
		selector(`${cell}[data-range="start"] > [data-slot="day"]`, {
			borderStartEndRadius: "0",
			borderEndEndRadius: "0",
		});
		selector(`${cell}[data-range="end"] > [data-slot="day"]`, {
			borderStartStartRadius: "0",
			borderEndStartRadius: "0",
		});

		// Outside the day and over its neighbors, so the ring shows on a filled day too.
		const focused = `${day}:focus-visible, ${header} > :focus-visible`;
		selector(focused, {
			zIndex: "1",
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
		});

		// It keeps its line when it's empty, so nothing below it moves.
		selector('.calendar > [data-slot="message"]', {
			minHeight: "1.5em",
			marginBlockStart: spacing(0.5),
			color: "@calendar.message.color",
			fontSize: "@calendar.message.font-size",
			overflowWrap: "anywhere",
		});

		// Forced colors mode drops every fill and shadow, so a picked day takes the system's own pair
		// for one, and a range is its two lines.
		selector(`${day}${unavailable}, ${day}[data-booked]${unavailable}, ${button}${unavailable}`, {
			[FORCED_COLORS]: { color: "GrayText" },
		});
		selector(`.calendar${middle}, .calendar${middle}:hover`, {
			[FORCED_COLORS]: { borderColor: "Highlight" },
		});
		selector(`.calendar${picked}, .calendar${picked}:hover`, {
			[FORCED_COLORS]: {
				forcedColorAdjust: "none",
				background: "Highlight",
				color: "HighlightText",
			},
		});
		selector(focused, { [FORCED_COLORS]: { outlineColor: "CanvasText" } });
	},
);
