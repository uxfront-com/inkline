import type { SidebarRecipeProps } from "../../recipes.ts";

/** A page people can go to. */
export interface SidebarLink {
	/** Its key, unique in the sidebar. */
	id: string;
	label: string;
	href: string;
	/** A short count or status after the label, like "3". */
	badge?: string;
	/** What the badge means, for screen readers, like "3 unread". Without it, they read the badge as it is. */
	badgeLabel?: string;
}

/** Pages behind one button, which opens and closes them. It holds links and no other group. */
export interface SidebarGroup {
	/** Its key, unique in the sidebar. `expanded` holds these. */
	id: string;
	label: string;
	children: Array<SidebarLink>;
}

/** A visible heading over some of the items. */
export interface SidebarSection {
	heading: string;
	items: Array<SidebarLink | SidebarGroup>;
}

export type SidebarItem = SidebarLink | SidebarGroup | SidebarSection;

/** The classes a styled Sidebar gives the parts the headless one draws. */
export interface SidebarClasses {
	header?: string;
	content?: string;
	footer?: string;
	section?: string;
	heading?: string;
	list?: string;
	item?: string;
	itemCurrent?: string;
	badge?: string;
	action?: string;
	sublist?: string;
	subitem?: string;
	subitemCurrent?: string;
	drawer?: string;
	tooltip?: string;
}

export interface SidebarBaseProps extends Pick<SidebarRecipeProps, "size"> {
	/** The sidebar's ID, which the ID of every part starts with, so two sidebars can share a page. */
	id: string;
	/** Names the navigation, like "Workspace". Screen readers add the word "navigation". */
	label: string;
	/** The links, groups and sections, in order. */
	items: Array<SidebarItem>;
	/** The `href` of the page people are on. It marks that link, and the group it's in. */
	current?: string;
	/** Lets people fold it into a rail of icons. Every item outside a group then needs an icon. */
	collapsible?: boolean;
	/** On a small screen, puts the panel in a Drawer behind a button. Without it, the panel stays in the page. */
	drawer?: boolean;
	/** Names the button that folds it. It stays the same, folded or not. */
	toggleLabel?: string;
	/** Names the button that opens it on a small screen. */
	openLabel?: string;
	/** Names the Drawer's close button. */
	closeLabel?: string;
	classes?: SidebarClasses;
}

export interface SidebarProps
	extends Omit<SidebarBaseProps, "classes">, Pick<SidebarRecipeProps, "color" | "variant"> {}
