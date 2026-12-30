import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { appLayoutRecipe } from "virtual:styleframe";

import IAppLayoutBase from "../headless/IAppLayoutBase.uf.tsx";
import type { AppLayoutProps } from "../types.ts";

/**
 * The styled App Layout: the headless frame with the theme's app layout recipe. It puts a header across
 * the top, a sidebar at the start, the page in its one `<main>`, an end panel at the far side and a
 * footer, in that order, with a skip link first. The page scrolls unless `scroll="content"` asks for a
 * frame as tall as the screen. A header stays while its `<header>` has `data-position="sticky"`, as
 * `INavbar` has with `position="sticky"`, and the side panels stay under it.
 */
export default function IAppLayout({
	scroll = "page",
	footerAnchor = "content",
	skipLabel = "Skip to content",
	asideLabel,
}: AppLayoutProps) {
	const slots = defineSlots<{
		/** The Navbar, or a `<header>` of your own. One that stays says so with `data-position="sticky"`. */
		header?(): Element;
		/** The Sidebar, or a `<nav>` of your own with a name. */
		sidebar?(): Element;
		/** The page, which goes in the frame's `<main>`. */
		default?(): Element;
		/** A panel that supports the page, at the far side, like the details of what's selected. */
		aside?(): Element;
		/** What goes in the page's footer. */
		footer?(): Element;
	}>();

	return (
		<IAppLayoutBase
			class={appLayoutRecipe({})}
			scroll={scroll}
			footerAnchor={footerAnchor}
			skipLabel={skipLabel}
			asideLabel={asideLabel}
		>
			{{
				header: slots.header,
				sidebar: slots.sidebar,
				default: slots.default,
				aside: slots.aside,
				footer: slots.footer,
			}}
		</IAppLayoutBase>
	);
}
