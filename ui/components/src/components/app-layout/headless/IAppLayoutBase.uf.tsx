import { defineSlots, onMounted, onUnmounted, useId, useTemplateRef } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { connectSkipLink, disconnectSkipLink } from "../layer";
import type { AppLayoutBaseProps } from "../types.ts";

// The frame around every page of an app. It renders what no other component does: the skip link, the
// page's one `<main>`, the `<aside>` and the `<footer>`. The Navbar is already a `<header>` and the
// Sidebar a `<nav>`, so their parts are plain elements, and add no landmark. A part renders only when
// its slot is given, in one order for `Tab` and for the screen.
//
// The `<main>` takes focus only where it has to. One that scrolls is in the tab order, so the keyboard
// can scroll it. A page's `<main>` has no `tabindex` until people use the skip link, which `layer.ts`
// follows. Before the script runs, and on Astro, the link is a plain link to the `<main>`'s `id`.
export default function IAppLayoutBase({
	scroll = "page",
	footerAnchor = "content",
	skipLabel = "Skip to content",
	asideLabel,
}: AppLayoutBaseProps) {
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
	// The link and its target agree on the server too, since the ID is the framework's own.
	const id = useId();
	const root = useTemplateRef<HTMLElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		connectSkipLink(el);
	});

	onUnmounted(() => {
		if (element) disconnectSkipLink(element);
		element = undefined;
	});

	return (
		<div ref={root} data-scroll={scroll} data-footer={footerAnchor}>
			<a data-slot="skip-link" href={`#${id}-main`}>
				{skipLabel}
			</a>
			{slots.header ? <div data-slot="header">{slots.header?.()}</div> : null}
			{slots.sidebar ? <div data-slot="sidebar">{slots.sidebar?.()}</div> : null}
			<main id={`${id}-main`} data-slot="main" tabindex={scroll === "content" ? 0 : undefined}>
				{slots.default?.()}
			</main>
			{slots.aside ? (
				<aside data-slot="aside" aria-label={asideLabel}>
					{slots.aside?.()}
				</aside>
			) : null}
			{slots.footer ? <footer data-slot="footer">{slots.footer?.()}</footer> : null}
		</div>
	);
}
