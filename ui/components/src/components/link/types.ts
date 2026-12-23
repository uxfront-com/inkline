import type { LinkRecipeProps } from "../../recipes.ts";

export interface LinkBaseProps extends Pick<LinkRecipeProps, "variant" | "color"> {
	/** The text, when it's plain text. The default slot takes its place. */
	label?: string;
	/** Where the link goes. Without one, it's HTML's placeholder for a link: plain text that takes no focus. */
	href?: string;
	/** Only the browser's own keywords, since a window's name could open a new tab with no warning. */
	target?: "_self" | "_blank" | "_parent" | "_top";
	/** The words that end a link with `target="_blank"`, for another language. */
	newTabLabel?: string;
}

export type LinkProps = LinkBaseProps;
