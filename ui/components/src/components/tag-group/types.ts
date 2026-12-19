import type { TagGroupRecipeProps } from "../../recipes.ts";

/** One tag in a group. */
export interface TagGroupItem {
	/** The tag's key, unique in the group, and what `remove` hands back with the rest of the entry. */
	value: string;
	/** The tag's text, which also names its remove button, like "Remove Bug". */
	label: string;
	/** Makes the tag's label a link, to a page about what it names. */
	href?: string;
	/** Dims this tag, drops its remove button and turns its link off. */
	disabled?: boolean;
	/** Drops this tag's remove button, so people can read it but not remove it. */
	readonly?: boolean;
}

export interface TagGroupBaseProps extends Pick<TagGroupRecipeProps, "size"> {
	/** The tags, in order. The group shows them and never changes the list itself. */
	tags: Array<TagGroupItem>;
	/** Names the list, like "Labels", for screen readers. Or point `ariaLabelledby` at a visible heading. */
	label?: string;
	/** The id of a visible heading that names the list, exposed on it as `aria-labelledby`. */
	ariaLabelledby?: string;
	/** Ids of the elements that describe the list, exposed on it as `aria-describedby`. */
	ariaDescribedby?: string;
	/** Gives every tag a remove button, which fires `remove`. */
	removable?: boolean;
	/** Dims every tag, drops their remove buttons and turns their links off. */
	disabled?: boolean;
	/** Drops every remove button, so people can read the tags but not remove them. Links still work. */
	readonly?: boolean;
	/**
	 * Each remove button's name, which screen readers read and voice control users say, where `{label}`
	 * stands for the tag's label, like `"{label} entfernen"`. `"Remove {label}"` by default.
	 */
	removeLabel?: string;
	/**
	 * What screen readers announce once a tag whose remove button was pressed has gone, where `{label}`
	 * stands for its label. `"{label} removed"` by default.
	 */
	removedLabel?: string;
	/** What the group says when it has no tags, `"No tags"` by default. The `empty` slot takes its place. */
	emptyLabel?: string;
	/**
	 * The id of the element focus goes to when a removed tag has no removable tag after it, like the
	 * field the tags came from. Without one, or with an id that matches nothing, focus goes to the
	 * removable tag before it.
	 */
	fallbackFocus?: string;
}

export type TagGroupProps = TagGroupBaseProps;
