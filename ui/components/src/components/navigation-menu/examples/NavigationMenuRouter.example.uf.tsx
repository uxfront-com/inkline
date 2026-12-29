import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import INavigationMenu from "../styled/INavigationMenu.uf.tsx";
import { items } from "./items";

/**
 * Links that change the page with no load, the way a router's do. The section closes, and the marks
 * move to where people went.
 *
 * @category Components/Navigation/Navigation Menu
 */
export default function NavigationMenuRouter() {
	const path = ref("#headphones");
	function go(event: MouseEvent) {
		event.preventDefault();
		path.value = (event.currentTarget as HTMLAnchorElement).hash;
	}
	return (
		<div class="_display:grid _gap:md _padding-bottom:[10rem]">
			<INavigationMenu items={items} label="Shop, with a router" current={path.value}>
				{{
					item: ({ item, current }) => (
						<a href={item.href} aria-current={current ? "page" : undefined} onClick={go}>
							{item.label}
						</a>
					),
				}}
			</INavigationMenu>
			<p class="_margin:[0] _font-size:sm">
				You're on <span class="_font-weight:semibold">{path.value.replace("#", "/")}</span>
			</p>
		</div>
	);
}
