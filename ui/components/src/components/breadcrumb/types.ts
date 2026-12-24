import type { BreadcrumbRecipeProps, LinkRecipeProps } from "../../recipes.ts";

/** One step of a trail: a page, from the top of the site down to the current one. */
export interface BreadcrumbItem {
	/** The step's name. Its page's own title is the one people recognize. */
	label: string;
	/** The step's page, unique in the trail. The current page has one too. */
	href: string;
}

export interface BreadcrumbBaseProps
	extends Pick<BreadcrumbRecipeProps, "size">, Pick<LinkRecipeProps, "color"> {
	/** The steps, from the top of the site down. The last one is the current page. */
	items: Array<BreadcrumbItem>;
	/** The navigation's name, `"Breadcrumb"` by default. Screen readers add the word "navigation" themselves. */
	label?: string;
	/**
	 * How many steps show before the ones after the first collapse behind a "…" button, 2 at the least.
	 * Without it, nothing collapses.
	 */
	maxItems?: number;
	/**
	 * The name of the button for the collapsed steps, `"More pages"` by default. It's the same open and
	 * closed, so it says what's inside, and never "Show" or "Hide".
	 */
	moreLabel?: string;
}

export type BreadcrumbProps = BreadcrumbBaseProps;
