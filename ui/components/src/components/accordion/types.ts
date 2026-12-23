import type { AccordionRecipeProps } from "../../recipes.ts";

export interface AccordionBaseProps {
	/** The level of every section's heading, which fits the page's outline: `3` under an `<h2>`. */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
	/**
	 * Opens one section at a time. The sections share it as their HTML `name`, so give each Accordion
	 * on a page its own. Without it, people can open as many sections as they like.
	 */
	name?: string;
}

export interface AccordionProps
	extends AccordionBaseProps, Pick<AccordionRecipeProps, "color" | "variant" | "size"> {}

export interface AccordionItemProps {
	/**
	 * The section's heading, when it's plain text, like "Can I return something?". The
	 * `headingContent` slot takes its place for anything more.
	 */
	heading?: string;
}

/** The look a styled Accordion gives its sections. */
export type AccordionLook = Required<Pick<AccordionRecipeProps, "color" | "variant" | "size">>;
