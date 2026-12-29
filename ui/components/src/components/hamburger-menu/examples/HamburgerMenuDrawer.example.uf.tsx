import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IDrawer from "../../drawer/styled/IDrawer.uf.tsx";
import ILink from "../../link/styled/ILink.uf.tsx";
import IHamburgerMenu from "../styled/IHamburgerMenu.uf.tsx";

const links = [
	{ label: "Products", href: "#products" },
	{ label: "Pricing", href: "#pricing" },
	{ label: "Support", href: "#support" },
];

// The frame around an embed is as tall as its content, and a drawer opens inside it, so the example
// has a height of its own.
/**
 * A Drawer, whose own close button is the way out, since the hamburger is behind it. Focus comes back
 * to the hamburger as it closes.
 *
 * @category Components/Navigation/HamburgerMenu
 */
export default function HamburgerMenuDrawer() {
	const open = ref(false);
	return (
		<div class="_min-height:[20rem]">
			<nav aria-label="Store">
				<IHamburgerMenu showLabel={true} aria-haspopup="dialog" v-model:open={open.value} />
				<IDrawer
					id="hamburger-menu-links"
					side="start"
					size="sm"
					title="Menu"
					open={open.value}
					onClose={() => {
						open.value = false;
					}}
				>
					<ul role="list" class="_margin:[0] _padding:[0] _list-style-type:[none]">
						{links.map((link) => (
							<li key={link.href} class="_padding-y:xs">
								<ILink
									label={link.label}
									href={link.href}
									variant="standalone"
									onClick={() => {
										open.value = false;
									}}
								/>
							</li>
						))}
					</ul>
				</IDrawer>
			</nav>
		</div>
	);
}
