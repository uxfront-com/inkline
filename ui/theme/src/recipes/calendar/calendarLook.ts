/**
 * The colors a day takes in each state, shared by the Calendar's root recipe, which
 * styles the parts `ICalendar` renders, and the day recipe, for markup of your own.
 */
export const calendarVariants = ["solid", "outline", "soft", "subtle"] as const;
export type CalendarVariant = (typeof calendarVariants)[number];

export const calendarSizes = ["sm", "md", "lg"] as const;
export type CalendarSize = (typeof calendarSizes)[number];

/** What a picked day is drawn with. `mark` is what has 3:1 against the calendar around it. */
interface PickedColors {
	background: string;
	color: string;
	mark: string;
}

const solid = { background: "@color.primary", color: "@color.white", mark: "@color.primary" };
const tint = {
	light: { background: "@color.primary-200", color: "@color.primary-800", mark: "@color.primary" },
	dark: {
		background: "@color.primary-700",
		color: "@color.primary-100",
		mark: "@color.primary-300",
	},
};

/** The picked day and a range's two ends, in the light and the dark theme. */
export const pickedColors: Record<CalendarVariant, { light: PickedColors; dark: PickedColors }> = {
	solid: { light: solid, dark: solid },
	outline: {
		light: { background: "transparent", color: "@color.primary", mark: "@color.primary" },
		dark: { background: "transparent", color: "@color.primary-300", mark: "@color.primary-300" },
	},
	soft: tint,
	subtle: tint,
};

/** The days between a range's ends, the same in every variant. */
export const middleColors: { light: PickedColors; dark: PickedColors } = {
	light: { background: "@color.primary-100", color: "@color.primary-700", mark: "@color.primary" },
	dark: {
		background: "@color.primary-800",
		color: "@color.primary-200",
		mark: "@color.primary-300",
	},
};

/** Today's number, and so the bar under it. */
export const todayColor = { light: "@color.primary-700", dark: "@color.primary-300" };

/** How thick the marks are: today's bar and a range's lines, a ring, and the bar of `soft`. */
export const MARK_SIZE = "2px";
const RING_SIZE = "1px";
const SOFT_BAR_SIZE = "3px";

/** A dark theme around the calendar, as Styleframe's `dark` modifier reads it. */
export const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** A color token as the CSS variable it's written to, for a value Styleframe doesn't read tokens in. */
export const cssColor = (token: string) => `var(--${token.slice(1).replace(".", "--")})`;

/** The mark a picked day is drawn with, but for the fill of `solid`, which is its own. */
export function pickedShadow(variant: CalendarVariant, { mark }: PickedColors): string {
	if (variant === "solid") {
		return "none";
	}
	return variant === "soft"
		? `inset 0 -${SOFT_BAR_SIZE} 0 ${cssColor(mark)}`
		: `inset 0 0 0 ${RING_SIZE} ${cssColor(mark)}`;
}

/** The bar under today's number, on a pseudo-element of the day. */
export const TODAY_BAR = {
	content: '""',
	position: "absolute",
	insetBlockEnd: "0.25rem",
	insetInline: "30%",
	borderBlockEnd: `${MARK_SIZE} solid currentColor`,
	pointerEvents: "none",
} as const;
