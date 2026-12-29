// A harness parent for the headless Navigation Menu. `plain` has every prop left to its default,
// `named` takes its name from a heading, `mine` has a button of its own for the folded list, and
// `unnamed` and `hollow` are what it warns about. `twice` has the current page in it two times.
import INavigationMenuBase from "../../../src/components/navigation-menu/headless/INavigationMenuBase.uf.tsx";
import type { NavigationMenuItem } from "../../../src/components/navigation-menu/types.ts";

const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{ label: "All products", href: "#products" },
			{
				label: "Sound",
				items: [
					{ label: "Headphones", href: "#headphones", description: "Over and in ear" },
					{ label: "Speakers", href: "#speakers" },
				],
			},
		],
	},
	{ label: "Support", items: [{ label: "Help center", href: "#help" }] },
	{ label: "Pricing", href: "#pricing" },
];
const twice: Array<NavigationMenuItem> = [
	...items,
	{ label: "Headphones again", href: "#headphones" },
];
const hollow: Array<NavigationMenuItem> = [
	{ label: "Shop", items: [{ label: "Sound", items: [] }] },
];

export default function NavigationMenuBaseCase({
	scenario = "plain",
	current = "",
}: {
	scenario?: "plain" | "named" | "mine" | "unnamed" | "hollow" | "twice";
	current?: string;
}) {
	return (
		<div>
			{scenario === "plain" ? <INavigationMenuBase items={items} current={current} /> : null}
			{scenario === "named" ? (
				<>
					<h2 id="shop">Shop</h2>
					<INavigationMenuBase items={items} label="" aria-labelledby="shop" />
				</>
			) : null}
			{scenario === "mine" ? (
				<INavigationMenuBase items={items} label="Hilfe" class="mine" lang="de">
					{{
						toggle: ({ controls }) => (
							<button type="button" id="browse" popovertarget={controls} aria-controls={controls}>
								Browse
							</button>
						),
					}}
				</INavigationMenuBase>
			) : null}
			{scenario === "unnamed" ? <INavigationMenuBase items={items} label=" " /> : null}
			{scenario === "hollow" ? <INavigationMenuBase items={hollow} /> : null}
			{scenario === "twice" ? <INavigationMenuBase items={twice} current="#headphones" /> : null}
		</div>
	);
}
