import "virtual:styleframe.css";
import INavigationMenu from "../styled/INavigationMenu.uf.tsx";
import type { NavigationMenuItem } from "../types.ts";

const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{ label: "Headphones", href: "#headphones" },
			{ label: "Speakers", href: "#speakers" },
		],
	},
	{ label: "Pricing", href: "#pricing" },
];

/**
 * The two variants, the smaller and the larger size, and the two colors that stay the same in every
 * theme, each on the background it's for.
 *
 * @category Components/Navigation/Navigation Menu
 */
export default function NavigationMenuLooks() {
	return (
		<div class="_display:grid _gap:xs">
			<div class="_padding:sm">
				<INavigationMenu items={items} label="Ghost" current="#headphones" collapse="never" />
			</div>
			<div class="_padding:sm">
				<INavigationMenu
					items={items}
					label="Link"
					current="#headphones"
					collapse="never"
					variant="link"
				/>
			</div>
			<div class="_padding:sm">
				<INavigationMenu
					items={items}
					label="Small"
					current="#headphones"
					collapse="never"
					size="sm"
				/>
			</div>
			<div class="_padding:sm">
				<INavigationMenu
					items={items}
					label="Large"
					current="#headphones"
					collapse="never"
					size="lg"
				/>
			</div>
			<div class="_padding:sm _border-radius:md _background-color:white">
				<INavigationMenu
					items={items}
					label="Light"
					current="#headphones"
					collapse="never"
					color="light"
				/>
			</div>
			<div class="_padding:sm _border-radius:md _background-color:gray-900">
				<INavigationMenu
					items={items}
					label="Dark"
					current="#headphones"
					collapse="never"
					color="dark"
				/>
			</div>
		</div>
	);
}
