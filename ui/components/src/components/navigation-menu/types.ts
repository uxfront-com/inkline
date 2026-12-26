import type { NavigationMenuRecipeProps } from "../../recipes.ts";

/** A page people can go to. */
export interface NavigationMenuLink {
	/** The text people see. */
	label: string;
	/** Where the link goes. */
	href: string;
	/** A line under the link, inside a section. It's beside the link, so it isn't part of its name. */
	description?: string;
	items?: undefined;
}

/** Links under a heading, inside a section. */
export interface NavigationMenuGroup {
	/** The heading, which names the group's list. */
	label: string;
	items: Array<NavigationMenuLink>;
	href?: undefined;
}

/** A button that opens a panel of links. Its own page goes first inside, like "All products". */
export interface NavigationMenuSection {
	/** The button's text. */
	label: string;
	items: Array<NavigationMenuLink | NavigationMenuGroup>;
	href?: undefined;
}

/** A link or a section, never both. */
export type NavigationMenuItem = NavigationMenuLink | NavigationMenuSection;

export interface NavigationMenuBaseProps extends Pick<
	NavigationMenuRecipeProps,
	"color" | "variant" | "size"
> {
	/** The links and the sections, in order. */
	items: Array<NavigationMenuItem>;
	/** The navigation's name, `"Main"` by default. Screen readers add the word "navigation" themselves. */
	label?: string;
	/** The `href` of the page people are on, which marks its link and its section. Your app passes it, like from its router. */
	current?: string;
	/** The name of the button that opens the folded list, `"Menu"` by default. It's the same open and closed. */
	menuLabel?: string;
	/** The width under which the list folds behind that button: 640px, 768px (`md`, the default), 1024px or never. */
	collapse?: "sm" | "md" | "lg" | "never";
}

export type NavigationMenuProps = NavigationMenuBaseProps;
