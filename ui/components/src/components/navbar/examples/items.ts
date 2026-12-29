import type { NavigationMenuItem } from "../../navigation-menu/types.ts";

/** The shop's links in most of the examples. They're fragments, so following one stays on the page. */
export const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{ label: "All products", href: "#products" },
			{ label: "Headphones", href: "#headphones" },
			{ label: "Speakers", href: "#speakers" },
		],
	},
	{ label: "Pricing", href: "#pricing" },
];
