import { ref, useId, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./HamburgerMenuList.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import IHamburgerMenu from "../styled/IHamburgerMenu.uf.tsx";

const links = [
	{ label: "Products", href: "#products" },
	{ label: "Pricing", href: "#pricing" },
	{ label: "Support", href: "#support" },
];

// The frame around an embed is as tall as its content, so there's room for the list under the button,
// and beside it on a phone.
/**
 * A list in place. The browser opens it from `popovertarget`, with no script, and its `toggle` event
 * turns the X back into bars when `Escape` or a press outside closes it.
 *
 * @category Components/Navigation/HamburgerMenu
 */
export default function HamburgerMenuList() {
	const open = ref(false);
	const id = useId();
	const list = useTemplateRef<HTMLUListElement>();
	return (
		<div class="_width:[20rem] _max-width:[100%] _padding-bottom:[9rem]">
			<nav aria-label="Shop" class="_display:flex">
				<IHamburgerMenu
					ariaControls={`${id}-links`}
					popovertarget={`${id}-links`}
					v-model:open={open.value}
				/>
				{/* `role="list"` keeps it a list in Safari, which drops the role from one without markers. */}
				<ul
					ref={list}
					id={`${id}-links`}
					class="hamburger-menu-links _background-color:surface _color:text"
					popover="auto"
					role="list"
					onToggle={(event: ToggleEvent) => (open.value = event.newState === "open")}
				>
					{links.map((link) => (
						<li key={link.href} class="_padding:xs">
							<ILink
								label={link.label}
								href={link.href}
								variant="standalone"
								onClick={() => list.value?.hidePopover()}
							/>
						</li>
					))}
				</ul>
			</nav>
		</div>
	);
}
