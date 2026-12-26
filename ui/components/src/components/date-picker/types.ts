import type { InputDateRecipeProps } from "../../recipes.ts";
import type { CalendarBaseProps, CalendarLabels } from "../calendar/types.ts";

/**
 * The Calendar's words and the Date Picker's own, in the language of `locale`. `{date}` is where a
 * date goes.
 */
export interface DatePickerLabels extends CalendarLabels {
	/** Names the button before there's a date, and the popup. "Choose date" by default. */
	open: string;
	/** Names the button once there's a date. "Change date, {date}" by default. */
	change: string;
	/** Names the popup's close button. "Close" by default. */
	close: string;
	/** The label of a range's first input. "Start date" by default. */
	start: string;
	/** The label of a range's second input. "End date" by default. */
	end: string;
	/** Shows under an empty field. "For example, {date}" by default. */
	example: string;
	/** The error for text that isn't a date. "Enter a real date, like {date}" by default. */
	notDate: string;
	/** The error for a date before `min`. "Enter {date} or later" by default. */
	tooEarly: string;
	/** The error for a date after `max`. "Enter {date} or earlier" by default. */
	tooLate: string;
	/** The error for an end before its start. "Enter an end date on or after the start date" by default. */
	endFirst: string;
	/** The error for a range over a day people can't pick. "Some of these dates are unavailable" by default. */
	crosses: string;
	/** The error for a range with only an end, once its form is checked. "Enter a start date" by default. */
	missingStart: string;
	/** The error for a range with only a start, once its form is checked. "Enter an end date" by default. */
	missingEnd: string;
}

/** What both Date Pickers take. `size` is the field's, and it sets the calendar's too. */
interface DatePickerSharedProps
	extends
		Pick<InputDateRecipeProps, "size">,
		Pick<
			CalendarBaseProps,
			| "range"
			| "min"
			| "max"
			| "unavailable"
			| "acrossUnavailable"
			| "today"
			| "locale"
			| "firstDay"
			| "months"
			| "caption"
			| "disabled"
		> {
	/** The first input's id, which a `<label for>` points at. The other parts' ids start with it. */
	id: string;
	/** The form sends the date under this name, as `YYYY-MM-DD`. A range sends both ends under it, the start first. */
	name?: string;
	/** The id of the form it belongs to, when it isn't inside it. */
	form?: string;
	/** The form can't be sent while it's empty. */
	required?: boolean;
	/** People can read the date and not change it. Its form still sends it. */
	readonly?: boolean;
	/** Names the input, or the group with `range`, when there's no visible label to point at it. */
	ariaLabel?: string;
	/** The id of a visible label, exposed as `aria-labelledby` on the input, or on the group with `range`. */
	ariaLabelledby?: string;
	/** The ids of what describes it, like a hint. The line under the field comes after them. */
	ariaDescribedby?: string;
	/** Marks it as wrong for a reason only the page knows, like a date its server refused. */
	ariaInvalid?: boolean;
	/** Its own words, for any language but English. Each one left out stays in English. */
	labels?: Partial<DatePickerLabels>;
}

/** The classes of the headless Date Picker's own parts. Its root takes `class` itself. */
export interface DatePickerClasses {
	/** The part around the inputs and the button, which draws the field's one border. */
	field?: string;
}

export interface DatePickerBaseProps extends DatePickerSharedProps {
	/** A class for each part of it that takes one. */
	classes?: DatePickerClasses;
}

export interface DatePickerProps
	extends DatePickerSharedProps, Pick<InputDateRecipeProps, "color" | "variant"> {}
