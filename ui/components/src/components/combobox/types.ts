import type { SelectRecipeProps } from "../../recipes.ts";
import type { InputAutocomplete } from "../input/types.ts";
import type { SelectItem } from "../select/types.ts";

export interface ComboboxBaseProps extends Pick<SelectRecipeProps, "size"> {
	/**
	 * The text field's `id`, which a Field's `<label for>` names. The panel's and the options' ids
	 * start with it, or with `name` when there's none, so give a Combobox one of the two.
	 */
	id?: string;
	/** The name the form submits the value under. */
	name?: string;
	/**
	 * What people pick from, the same list a Select takes: options, `{ label, options }` groups and
	 * `{ separator: true }` rules.
	 */
	options: Array<SelectItem>;
	/** Picks any number of values, each shown as a tag, so the value is an array. Set it once. */
	multiple?: boolean;
	/** The text shown in the empty field. It's never a value, so nothing submits. */
	placeholder?: string;
	/** Dims it, takes it out of its form and drops the tags' remove buttons. */
	disabled?: boolean;
	/** Shows the value and keeps it in its form, and opens nothing. */
	readonly?: boolean;
	/** Asks for a value before the form submits. */
	required?: boolean;
	/**
	 * Keeps text that's no option as the value, and submits it as typed. Without it, that text goes
	 * back to the value's label when people leave the field. It's for one value, so it does nothing
	 * with `multiple`.
	 */
	allowCustomValue?: boolean;
	/** Ends the list with an option that adds what people typed, which fires `create` with it. */
	creatable?: boolean;
	/**
	 * Shows only the options whose label holds what people typed, ignoring case and accents. `true`
	 * by default. With `false` it shows every option it's given, so bind `text` and narrow `options`
	 * yourself, like from a server.
	 */
	filter?: boolean;
	/** The `id` of the form it belongs to, when it isn't inside it. */
	form?: string;
	/** What the browser may fill the text field with, like `"country-name"`. `"off"` by default. */
	autocomplete?: InputAutocomplete;
	/** Names it, when no label does. */
	ariaLabel?: string;
	/** Ids of the elements that describe it, like a Field's hint and error. */
	ariaDescribedby?: string;
	/** Marks it invalid, with the error border. A Field sets it while it has an error. */
	ariaInvalid?: boolean;
	/**
	 * How the create option reads, where `{text}` stands for what people typed.
	 * `Create "{text}"` by default.
	 */
	createLabel?: string;
	/** The text shown, and announced, when nothing matches. `"No results"` by default. */
	emptyLabel?: string;
	/**
	 * What screen readers hear when one option matches, where `{count}` stands for how many.
	 * `"{count} result"` by default.
	 */
	resultLabel?: string;
	/**
	 * What screen readers hear when several options match, where `{count}` stands for how many.
	 * `"{count} results"` by default.
	 */
	resultsLabel?: string;
	/** The toggle button's name. `"Suggestions"` by default. */
	toggleLabel?: string;
	/**
	 * Each tag's remove button's name, where `{label}` stands for the value's label.
	 * `"Remove {label}"` by default.
	 */
	removeLabel?: string;
	/**
	 * What screen readers hear once a value is removed, where `{label}` stands for its label.
	 * `"{label} removed"` by default.
	 */
	removedLabel?: string;
}

export interface ComboboxProps
	extends ComboboxBaseProps, Pick<SelectRecipeProps, "color" | "variant"> {}
