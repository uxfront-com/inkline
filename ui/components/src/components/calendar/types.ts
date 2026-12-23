import type { CalendarRecipeProps } from "../../recipes.ts";

/** Two dates, each as `YYYY-MM-DD`, with `start` the earlier one. Both are in the range. */
export interface DateRange {
	start: string;
	end: string;
}

/** Days people can't pick, and why. With no `end`, it's `start` alone. */
export interface UnavailableDates {
	/** The first of the days, as `YYYY-MM-DD`. */
	start?: string;
	/** The last of the days, as `YYYY-MM-DD`. */
	end?: string;
	/** Only these days of the week, from 1, Monday, to 7. With no `start` or `end`, every one of them. */
	weekdays?: Array<number>;
	/** Why, as a short sentence, like "Closed on Sundays". People hear it and see it. */
	reason: string;
	/** Someone has these days already, so they look different from the ones nobody can have. */
	booked?: boolean;
}

/** The Calendar's own words, in the language of `locale`. */
export interface CalendarLabels {
	/** Names the button to the month before. "Previous month" by default. */
	previous: string;
	/** Names the button to the month after. "Next month" by default. */
	next: string;
	/** Names the select of months. "Month" by default. */
	month: string;
	/** Names the select of years. "Year" by default. */
	year: string;
	/** Ends today's name. "today" by default. */
	today: string;
	/** Ends the picked day's name, and what a pick announces. "selected" by default. */
	selected: string;
	/** Ends the name of a range's first day. "start of range" by default. */
	rangeStart: string;
	/** Ends the name of a range's last day. "end of range" by default. */
	rangeEnd: string;
	/** Ends the name of the days between. "in range" by default. */
	inRange: string;
	/** The reason of a day past `min` or `max`. A sentence, like the next two. "Unavailable" by default. */
	unavailable: string;
	/** Shows and is announced after the first press of a range. "Pick an end date" by default. */
	pickEnd: string;
	/** Ends the name of a day a half-picked range can't reach. "Starts a new range" by default. */
	newRange: string;
}

export interface CalendarBaseProps extends Pick<CalendarRecipeProps, "size"> {
	/** Names the Calendar for what its date is, like "Delivery date". Or point `ariaLabelledby` at a visible heading. */
	label?: string;
	/** The id of a visible heading that names the Calendar, exposed on it as `aria-labelledby`. */
	ariaLabelledby?: string;
	/** People pick two ends, in either order, and the value is a `DateRange`. */
	range?: boolean;
	/** The first date people can pick, as `YYYY-MM-DD`. */
	min?: string;
	/** The last date people can pick, as `YYYY-MM-DD`. */
	max?: string;
	/** The days people can't pick, each with its reason. */
	unavailable?: Array<UnavailableDates>;
	/** Lets a range run over unavailable days, the way time off runs over a weekend. */
	acrossUnavailable?: boolean;
	/** Today's date, as `YYYY-MM-DD`. Without it, the browser marks its own once the script runs. */
	today?: string;
	/** The language, the order, the digits and the calendar system, like `fa-IR` for Persian months. */
	locale?: string;
	/** The day the week starts on, from 1, Monday, to 7. The locale's, when there's none. */
	firstDay?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
	/** How many months show at once. Two stack where there's no room for them side by side. */
	months?: 1 | 2;
	/** What names the month: `text`, or two native selects that let people jump to a month and a year. */
	caption?: "text" | "select";
	/** People can look, and turn the months, and pick nothing. */
	readonly?: boolean;
	/** People can't pick a day or turn the months, but can still read them. */
	disabled?: boolean;
	/** The Calendar's own words, for any language but English. Each one left out stays in English. */
	labels?: Partial<CalendarLabels>;
}

export interface CalendarProps extends CalendarBaseProps, Pick<CalendarRecipeProps, "variant"> {}
