import type { PaginationItemRecipeProps } from "../../recipes.ts";

export interface PaginationBaseProps {
	/** How many pages there are. Leave it out when nobody knows, and set `hasNext`. */
	pages?: number;
	/** Whether there's a page after this one. Read only when `pages` is left out. */
	hasNext?: boolean;
	/** Makes every page a link, where `{page}` stands for its number, like `"/orders?page={page}"`. */
	href?: string;
	/** How many pages show on each side of the current one. */
	siblings?: number;
	/** Names the landmark, like "Orders". Leave out the word "navigation", which screen readers add. */
	label?: string;
	/** The word people see on Previous. */
	previousLabel?: string;
	/** The word people see on Next. */
	nextLabel?: string;
	/** Names each page, where `{page}` stands for its number. Keep the number in it. */
	pageLabel?: string;
	/**
	 * Announced once people have changed the page in place, with `{page}` and `{pages}` filled in. An
	 * empty string announces nothing.
	 */
	changedLabel?: string;
}

/**
 * `color` says what the row sits on: `neutral` follows the theme, and `light` and `dark` are for a
 * surface that's light or dark in both.
 */
export interface PaginationProps
	extends PaginationBaseProps, Pick<PaginationItemRecipeProps, "color" | "variant" | "size"> {}

export interface PaginationButtonBaseProps {
	/** What the control is. Previous and Next get their arrow from it. */
	kind: "page" | "previous" | "next";
	/** The page a press goes to. */
	page: number;
	/** What people see: a page's number, or the word on Previous or Next. */
	label: string;
	/** The whole name, like "Page 3", when the text needs more around it. */
	ariaLabel?: string;
	/** Marks the current page, which can still be pressed. */
	current?: boolean;
	/** Keeps the control in place and focusable, and doing nothing. */
	disabled?: boolean;
}

export interface PaginationLinkBaseProps extends PaginationButtonBaseProps {
	/** The page's address. */
	href: string;
}
