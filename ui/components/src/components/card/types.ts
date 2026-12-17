import type { CardRecipeProps } from "../../recipes.ts";

export interface CardBaseProps {
	/**
	 * The heading, which says what the card is about, like "Analytical Engine". The `headingContent`
	 * slot takes its place for more than plain text, like your router's link. It isn't `title`, which is
	 * an HTML attribute that shows a tooltip.
	 */
	heading?: string;
	/** The heading's level, which fits the page's outline: `3` under a section's `<h2>`. */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
	/** Links the card through its heading, and stretches the link over the whole card. */
	href?: string;
	/**
	 * The element it renders: `section` or `div` for a card that isn't self-contained. In a list of
	 * cards, put each card in an `<li>` of your own, which is valid HTML on every framework.
	 */
	element?: "article" | "section" | "div";
}

export interface CardProps
	extends CardBaseProps, Pick<CardRecipeProps, "color" | "variant" | "size"> {}
