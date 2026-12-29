import type { ListRecipeProps } from "../../recipes.ts";

/** One row. Your own fields can sit beside these, and the slots get them all. */
export interface ListItem {
	/** Tells the row from every other one in the list, and is what `current` holds. */
	id: string;
	/** What the row is about, like a person's name. It names the row's link, and it's all a row needs. */
	label: string;
	/** A line or two under the label. */
	description?: string;
	/** A short detail at the end of the row, like a time or a count. */
	meta?: string;
	/** Makes the label a link, and stretches it over the row. */
	href?: string;
}

/**
 * The row a slot is given: the app's own type. An Angular template can't know it and has a plain
 * `ListItem` there, so that one alone reads any field.
 */
export type ListSlotItem<Item> = [ListItem, keyof ListItem, keyof Item] extends [
	Item,
	keyof Item,
	keyof ListItem,
]
	? any
	: Item;

export interface ListBaseProps<Item extends ListItem> {
	/** The rows, in the order they show. */
	items: Array<Item>;
	/** Names the list for screen readers, like "Members". A visible heading is better, through `ariaLabelledby`. */
	label?: string;
	/** The `id` of the heading that names the list, in place of `label`. */
	ariaLabelledby?: string;
	/** `ol` when the order means something, like a ranking. `ul` by default. */
	element?: "ul" | "ol";
	/** The `id` of the row people are on. */
	current?: string;
}

export interface ListProps<Item extends ListItem>
	extends ListBaseProps<Item>, Pick<ListRecipeProps, "size"> {
	/** Draws a line between rows. */
	divided?: boolean;
}
