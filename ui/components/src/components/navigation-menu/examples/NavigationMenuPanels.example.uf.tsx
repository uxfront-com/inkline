import "virtual:styleframe.css";
import INavigationMenu from "../styled/INavigationMenu.uf.tsx";
import type { NavigationMenuItem } from "../types.ts";

const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{
				label: "Sound",
				items: [
					{ label: "Headphones", href: "#headphones", description: "Over and in ear" },
					{ label: "Speakers", href: "#speakers", description: "For a desk or a room" },
				],
			},
			{
				label: "New this week",
				items: [
					{ label: "Studio One", href: "#studio-one", description: "Our first open headphones" },
				],
			},
		],
	},
	{ label: "Pricing", href: "#pricing" },
];

/**
 * A panel with two groups under their headings, a line under each link, and a picture inside one link,
 * from the `item` slot.
 *
 * @category Components/Navigation/Navigation Menu
 */
export default function NavigationMenuPanels() {
	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[14rem]">
			{" "}
			<INavigationMenu items={items} label="Shop, with panels">
				{{
					item: ({ item, current }) => (
						<a href={item.href} aria-current={current ? "page" : undefined}>
							{item.href === "#studio-one" ? (
								<svg
									class="_flex-shrink:[0] _width:[1.875rem] _height:[1.625rem]"
									viewBox="9 3 30 26"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									aria-hidden="true"
								>
									<path d="M13 20v-4a11 11 0 0 1 22 0v4" />
									<rect x="10" y="18" width="6" height="9" rx="2" />
									<rect x="32" y="18" width="6" height="9" rx="2" />
								</svg>
							) : null}
							{item.label}
						</a>
					),
				}}
			</INavigationMenu>
		</div>
	);
}
