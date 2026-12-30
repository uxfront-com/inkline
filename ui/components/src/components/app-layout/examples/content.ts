// What the App Layout's examples share: the Sidebar's items and the page's sections.
import type { SidebarItem } from "../../sidebar/types.ts";

/** The app's pages. They're fragments, so following one stays on the page. */
export const ITEMS: Array<SidebarItem> = [
	{ id: "inbox", label: "Inbox", href: "#inbox", badge: "3", badgeLabel: "3 unread" },
	{ id: "reports", label: "Orders", href: "#orders" },
	{ id: "team", label: "Team", href: "#team" },
	{ id: "settings", label: "Settings", href: "#settings" },
];

/** A page's headings. */
export const SECTIONS: Array<string> = ["Delivery", "Returns", "Repairs"];
/** The lines under each heading: enough for the page to scroll, or few enough to fit the box. */
export const LINES: Array<number> = [...Array(4).keys()];
export const FEW_LINES: Array<number> = [0];
