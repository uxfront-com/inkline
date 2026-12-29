import type { EmptyStateRecipeProps } from "../../recipes.ts";

export interface EmptyStateBaseProps {
	/**
	 * Says what's missing, like "No projects yet". It isn't `title`, which is an HTML attribute that
	 * shows a tooltip.
	 */
	heading: string;
	/** Makes `heading` a real heading, at the level that fits the page. Without it, it's a paragraph. */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
	/**
	 * Tells screen readers about an empty state that has just appeared, like after a search. Leave it
	 * out when the page loads with it, when something else says it, like a Table's `emptyLabel`, and
	 * when you move focus to it.
	 */
	announce?: "polite";
}

export interface EmptyStateProps extends EmptyStateBaseProps, Pick<EmptyStateRecipeProps, "size"> {}
