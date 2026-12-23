import type { TabsRecipeProps } from "../../recipes.ts";

/** One tab, and the panel it opens. */
export interface TabItem {
	/**
	 * The tab's key, unique in its list and with no spaces. It ends its panel's `id`, so it's part of
	 * every link to it.
	 */
	value: string;
	/** The tab's text, a word or two, which also names its panel. */
	label: string;
	/** Keeps the tab in its place, where the arrow keys still reach it, but people can't open it. */
	disabled?: boolean;
}

export interface TabsBaseProps extends Pick<TabsRecipeProps, "size" | "orientation"> {
	/**
	 * What every id inside starts with, so a panel is always at `#<id>-<value>`. Write it yourself, and
	 * give each Tabs on a page its own, since a changed one breaks the links people shared.
	 */
	id: string;
	/** The tabs, in order, each with a panel of its own. */
	tabs: Array<TabItem>;
	/** Names the list, like "Account", for screen readers. Or point `ariaLabelledby` at a visible heading. */
	label?: string;
	/** The id of a visible heading that names the list, exposed on it as `aria-labelledby`. */
	ariaLabelledby?: string;
	/** Ids of the elements that describe the list, exposed on it as `aria-describedby`. */
	ariaDescribedby?: string;
	/**
	 * Whether the arrow keys open a tab as they reach it, or wait for `Enter` or `Space`, for panels
	 * that take time to load.
	 */
	activation?: "automatic" | "manual";
}

export interface TabsProps extends TabsBaseProps, Pick<TabsRecipeProps, "color" | "variant"> {}
