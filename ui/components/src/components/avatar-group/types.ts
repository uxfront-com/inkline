import type { AvatarGroupRecipeProps } from "../../recipes.ts";
import type { AvatarProps } from "../avatar/types.ts";

/**
 * One person or team in a group. The photo, the initials, the status and the color are the Avatar's. A
 * `color` of their own, like one your app picks from their name, wins over the group's, and never
 * means anything.
 */
export interface AvatarGroupPerson extends Pick<
	AvatarProps,
	"src" | "srcset" | "initials" | "status" | "statusLabel" | "color"
> {
	/** The person's key, unique in the group, like their ID. Keep it the same while they're in it. */
	value: string;
	/** Names their face, and stands for them in the panel when the group hides them. */
	name: string;
	/** Makes their face, or their name in the panel, a link. */
	href?: string;
}

export interface AvatarGroupBaseProps extends Pick<AvatarGroupRecipeProps, "size"> {
	/** Everyone in the group, the most relevant first. The group shows the first few and never changes the list. */
	people: Array<AvatarGroupPerson>;
	/** Names the list, like "Team", for screen readers. Or point `ariaLabelledby` at a visible heading. */
	label?: string;
	/** The id of a visible heading that names the list, exposed on it as `aria-labelledby`. */
	ariaLabelledby?: string;
	/** Ids of the elements that describe the list, exposed on it as `aria-describedby`. */
	ariaDescribedby?: string;
	/** How many faces show before the count, at least 1. `5` by default, and `Infinity` shows everyone. */
	max?: number;
	/** How many people there really are, when `people` holds only the ones your app has loaded. */
	total?: number;
	/** Makes the count a link to a page with everyone, in place of the button that opens the panel. */
	countHref?: string;
	/** Makes the count plain text, for a group inside a link or beside everyone's names. */
	plain?: boolean;
	/**
	 * The count's name and the panel's title for one hidden person, where `{count}` stands for the
	 * number. `"+{count} more person"` by default.
	 */
	personLabel?: string;
	/**
	 * The same for several, `"+{count} more people"` by default. Keep the `+{count}` people see in it,
	 * so voice control users can say it.
	 */
	peopleLabel?: string;
	/** The panel's last line, for the people your app hasn't loaded, `"and {count} more"` by default. */
	restLabel?: string;
	/** The name of the panel's close button, `"Close"` by default. */
	closeLabel?: string;
}

/** The styled group also sets the Avatar's `shape`, `color` and `variant` on every face. A person's own `color` wins. */
export interface AvatarGroupProps
	extends AvatarGroupBaseProps, Pick<AvatarProps, "shape" | "color" | "variant"> {}
