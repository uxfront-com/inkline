import type { SelectRecipeProps } from "../../recipes.ts";

/** Its own words, in the language of `locale`. Each `{…}` is where a time or a number goes. */
export interface TimePickerLabels {
	/** Names the button that shows the times. "Show times" by default. */
	open: string;
	/** Names the list. "Times" by default. */
	list: string;
	/** Shows under an empty field. "For example, {time}" by default. */
	example: string;
	/** The error for text that isn't a time. "Enter a real time, like {time}" by default. */
	notTime: string;
	/** The error for a time before `min`. "Enter {time} or later" by default. */
	tooEarly: string;
	/** The error for a time after `max`. "Enter {time} or earlier" by default. */
	tooLate: string;
	/** The error for a time outside limits that go past midnight. "Enter a time from {from} to {to}" by default. */
	outside: string;
	/** The reason of a taken time that has none of its own. "Unavailable" by default. */
	unavailable: string;
	/** Says that one time is left, as people type. "{count} time" by default. */
	result: string;
	/** Says how many times are left, as people type. "{count} times" by default. */
	results: string;
}

/** Times people can't type or pick. */
export interface UnavailableTimes {
	/** The first time that's taken, as `HH:mm`. */
	start: string;
	/** The first time that's free again. Without it, `start` alone is taken. */
	end?: string;
	/** Why, in words people read, like "Fully booked". Without it, they read `labels.unavailable`. */
	reason?: string;
}

/** What both Time Pickers take. `size` is the field's. */
interface TimePickerSharedProps extends Pick<SelectRecipeProps, "size"> {
	/** The input's id, which a `<label for>` points at. The other parts' ids start with it. */
	id: string;
	/** The form sends the time under this name, as `HH:mm`. */
	name?: string;
	/** The id of the form it belongs to, when it isn't inside it. */
	form?: string;
	/** The first time people can type or pick, as `HH:mm`. Later than `max`, the times go past midnight. */
	min?: string;
	/** The last time people can type or pick, as `HH:mm`. */
	max?: string;
	/** Times people can't type or pick, and why. They stay in the list with their reason. */
	unavailable?: Array<UnavailableTimes>;
	/** The minutes between the list's times, a whole number above 0. People can type any minute. */
	interval?: number;
	/** The time the list opens at while the field is empty, as `HH:mm`. */
	openAt?: string;
	/** The language, which sets the clock, the words for AM and PM, and the digits. */
	locale?: string;
	/** The form can't be sent while it's empty. */
	required?: boolean;
	/** People can't use it, and its form leaves it out. */
	disabled?: boolean;
	/** People can read the time and not change it. Its form still sends it. */
	readonly?: boolean;
	/** Names the input when there's no visible label to point at it. */
	ariaLabel?: string;
	/** The id of a visible label, exposed as `aria-labelledby` on the input. */
	ariaLabelledby?: string;
	/** The ids of what describes it, like a hint. The line under the field comes after them. */
	ariaDescribedby?: string;
	/** Marks it as wrong for a reason only the page knows, like a time its server gave away. */
	ariaInvalid?: boolean;
	/** Its own words, for any language but English. Each one left out stays in English. */
	labels?: Partial<TimePickerLabels>;
}

/** The classes of the headless Time Picker's own parts. Its root takes `class` itself. */
export interface TimePickerClasses {
	/** The part around the input, the button and the list, which draws the field's one border. */
	field?: string;
}

export interface TimePickerBaseProps extends TimePickerSharedProps {
	/** A class for each part of it that takes one. */
	classes?: TimePickerClasses;
}

export interface TimePickerProps
	extends TimePickerSharedProps, Pick<SelectRecipeProps, "color" | "variant"> {}
