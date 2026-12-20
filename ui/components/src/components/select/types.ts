import type { SelectRecipeProps } from "../../recipes.ts";

/** One option people can pick. */
export interface SelectOption {
	/** What the form submits, unique in the list. */
	value: string;
	/** The text people read, and what typing searches. */
	label: string;
	/** Keeps it in the list, where people can't pick it, and the highlight skips it. */
	disabled?: boolean;
}

/** A heading over some of the options. */
export interface SelectGroup {
	label: string;
	options: Array<SelectOption>;
}

/** A rule between options or groups. */
export interface SelectSeparator {
	separator: true;
}

/** What a Select's `options` hold: options, groups and separators, in order. */
export type SelectItem = SelectOption | SelectGroup | SelectSeparator;

/** An `autocomplete` value for a Select, like `"country"`. */
/** A picked option's tag, as the Select draws it. */
export interface SelectTagItem {
	option: SelectOption;
	/** False when the Select is read-only. */
	removable: boolean;
	/** The remove button's name, from `removeLabel`. */
	removeLabel: string;
}

export type SelectAutocomplete =
	| "on"
	| "off"
	| "country"
	| "country-name"
	| "address-level1"
	| "address-level2"
	| "honorific-prefix"
	| "bday-day"
	| "bday-month"
	| "bday-year"
	| "cc-exp-month"
	| "cc-exp-year"
	| "cc-type"
	| "transaction-currency";

export interface SelectBaseProps extends Pick<SelectRecipeProps, "size"> {
	/**
	 * The control's `id`, which a Field's `<label for>` names. The panel's and the options' ids start
	 * with it, or with `name` when there's none, so give a Select one of the two.
	 */
	id?: string;
	/** The name the form submits the value under. */
	name?: string;
	/** What people pick from: options, `{ label, options }` groups and `{ separator: true }` rules. */
	options: Array<SelectItem>;
	/** Picks any number of values, each shown as a tag, so the value is an array. Set it once. */
	multiple?: boolean;
	/** The text shown while nothing is picked. It's never a value, so nothing submits. */
	placeholder?: string;
	/** Dims it, takes it out of its form and drops the tags' remove buttons. */
	disabled?: boolean;
	/**
	 * Shows the value and keeps it in its form, and opens nothing. It turns `nativeOnTouch` off, since
	 * a native select has no read-only state.
	 */
	readonly?: boolean;
	/** Asks for a value before the form submits. */
	required?: boolean;
	/**
	 * Shows the native `<select>` where the primary pointer is coarse, so phones and tablets get
	 * their own picker. It can't draw the panel, the options' icons or the tags, so turn it off with
	 * `false` when those have to look the same everywhere. `true` by default.
	 */
	nativeOnTouch?: boolean;
	/** The `id` of the form it belongs to, when it isn't inside it. */
	form?: string;
	/** What the browser may fill it with, like `"country"`. */
	autocomplete?: SelectAutocomplete;
	/** Names it, when no label does. */
	ariaLabel?: string;
	/** Ids of the elements that describe it, like a Field's hint and error. */
	ariaDescribedby?: string;
	/** Marks it invalid, with the error border. A Field sets it while it has an error. */
	ariaInvalid?: boolean;
	/**
	 * Each tag's remove button's name, where `{label}` stands for the value's label, like
	 * `"{label} entfernen"`. `"Remove {label}"` by default.
	 */
	removeLabel?: string;
	/**
	 * What screen readers hear once a value is removed, where `{label}` stands for its label.
	 * `"{label} removed"` by default.
	 */
	removedLabel?: string;
	/**
	 * What the control reads as its value when more than three are picked, where `{count}` stands
	 * for how many. `"{count} selected"` by default.
	 */
	countLabel?: string;
}

export interface SelectProps
	extends SelectBaseProps, Pick<SelectRecipeProps, "color" | "variant"> {}
