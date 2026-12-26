import type { SidebarItem } from "../../src/components/sidebar/types.ts";

/** Two links and a section with two groups, after as many links as `extra` says, enough to scroll. */
export function itemsWith(extra: number): Array<SidebarItem> {
	return [
		...Array.from({ length: extra }, (_, index) => ({
			id: `extra-${index}`,
			label: `Page ${index}`,
			href: `#extra-${index}`,
		})),
		{ id: "home", label: "Home", href: "#home" },
		{ id: "inbox", label: "Inbox", href: "#inbox", badge: "3", badgeLabel: "3 unread" },
		{
			heading: "Workspace",
			items: [
				{
					id: "reports",
					label: "Reports",
					children: [
						{ id: "sales", label: "Sales", href: "#sales", badge: "New" },
						{ id: "traffic", label: "Traffic", href: "#traffic" },
					],
				},
				{
					id: "settings",
					label: "Settings",
					children: [
						{ id: "members", label: "Members", href: "#members" },
						{ id: "billing", label: "Billing", href: "#billing" },
					],
				},
			],
		},
	];
}

/** The items with a mistake in them: two have the same id. */
export const TWICE: Array<SidebarItem> = [
	{ id: "home", label: "Home", href: "#home" },
	{ id: "home", label: "Start", href: "#start" },
];
