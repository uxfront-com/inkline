import type { TagRecipeProps } from "../../recipes.ts";

export interface TagBaseProps extends Pick<TagRecipeProps, "size"> {
	/**
	 * The text, when it's plain text. The default slot takes its place, but the remove button's name
	 * is built from this, so give it whenever the tag is removable.
	 */
	label?: string;
	/** Makes the label a link (`<a href>`), to a page about what the tag names. */
	href?: string;
	/** Adds a remove button after the label, which fires `remove`. The tag doesn't remove itself. */
	removable?: boolean;
	/**
	 * The remove button's whole name, which screen readers read and voice control users say, like
	 * `"Bug entfernen"`. Keep the tag's text in it. Without it, the name is "Remove" and the label.
	 */
	removeLabel?: string;
	/** Dims the tag, drops its remove button and turns its link off. */
	disabled?: boolean;
	/** Drops the remove button and keeps the tag's look, so people can read it but not remove it. A link still works. */
	readonly?: boolean;
}

export interface TagProps extends TagBaseProps {}
