import type { NavigationMenuItem } from "../types.ts";

/** A shop's main links and sections, which most of the examples show. */
export const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{ label: "All products", href: "#products" },
			{ label: "Headphones", href: "#headphones" },
			{ label: "Speakers", href: "#speakers" },
		],
	},
	{
		label: "Support",
		items: [
			{ label: "Help center", href: "#help" },
			{ label: "Contact us", href: "#contact" },
		],
	},
	{ label: "Pricing", href: "#pricing" },
];
