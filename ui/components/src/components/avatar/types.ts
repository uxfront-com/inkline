import type { AvatarRecipeProps } from "../../recipes.ts";

export interface AvatarBaseProps {
	/** The photo's address. The initials or the icon show until it loads, and when it can't. */
	src?: string;
	/** The same photo at other sizes, as on an `<img>`. */
	srcset?: string;
	/** How wide the photo shows, as on an `<img>`, to pick from `srcset`. */
	sizes?: string;
	/** When the photo loads, as on an `<img>`. Use `lazy` for avatars below the fold. */
	loading?: "eager" | "lazy";
	/**
	 * The whole avatar's name, like `"Ada Lovelace"`. Leave it out when the name is in text right
	 * beside it, and screen readers skip the avatar.
	 */
	alt?: string;
	/** Shown under the photo exactly as you give them, like `"AL"`. Without them, an icon shows. */
	initials?: string;
	/** Draws a dot in the corner, and adds its word to the avatar's name. */
	status?: "online" | "away" | "busy" | "offline";
	/** The status's word in your language. Without it, the word is "Online", "Away", "Busy" or "Offline". */
	statusLabel?: string;
}

export interface AvatarProps
	extends AvatarBaseProps, Pick<AvatarRecipeProps, "color" | "variant" | "shape" | "size"> {}
