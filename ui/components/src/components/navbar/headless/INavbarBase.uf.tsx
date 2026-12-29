import {
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	useId,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { connectSearch, disconnectSearch, followHeight, searchProblems } from "../layer";
import type { NavbarBaseProps } from "../types.ts";

// The bar at the top of a site. Straight in the page, a `<header>` is its banner, which needs no name.
// A part renders only when its slot is given, in one order for `Tab` and for the screen.
//
// There's one search for every screen, so what people typed is still there when the bar gets wider. It's
// a `popover`, which the browser opens from its button, so it works before a script runs and on Astro. On
// a wide screen nobody opens it, and CSS shows it in the bar. `layer.ts` adds what the browser leaves out.
export default function INavbarBase({ position = "static" }: NavbarBaseProps) {
	const slots = defineSlots<{
		/** A link home, with your logo or your name in it. */
		brand?(): Element;
		/** The Navigation Menu, with the site's links. */
		default?(): Element;
		/** A search form with an `action`, so it works before the script runs. */
		search?(): Element;
		/**
		 * Takes the place of the button that opens the search on a small screen. Set its `popovertarget`
		 * and `aria-controls` to `controls`, and give it a name. It isn't Menu's button, which is the
		 * Navigation Menu's: `menuLabel` renames that one, and only `INavigationMenuBase` has a `toggle`
		 * slot that takes a button of your own in its place.
		 */
		toggle?(props: { controls: string }): Element;
		/** A few buttons and links, and an account menu. */
		actions?(): Element;
	}>();
	const id = useId();
	const root = useTemplateRef<HTMLElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		connectSearch(el);
		followHeight(el, position === "sticky");
		if (isDev) {
			for (const problem of searchProblems(el)) console.warn(`[INavbar] ${problem}`, el);
		}
	});

	watch(
		() => position,
		(next) => {
			if (element) followHeight(element, next === "sticky");
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) {
			disconnectSearch(element);
			followHeight(element, false);
		}
		element = undefined;
	});

	return (
		<header ref={root} data-position={position}>
			{slots.brand ? <div data-slot="brand">{slots.brand?.()}</div> : null}
			{slots.default ? <div data-slot="navigation">{slots.default?.()}</div> : null}
			{slots.search ? (
				<>
					<div data-slot="search-toggle">
						{slots.toggle?.({ controls: `${id}-search` }) ?? (
							<button
								type="button"
								aria-label="Search"
								aria-controls={`${id}-search`}
								popovertarget={`${id}-search`}
							>
								<svg
									viewBox="0 0 16 16"
									width="16"
									height="16"
									fill="none"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linecap="round"
									aria-hidden="true"
								>
									<path d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.5-1.5L14 14" />
								</svg>
							</button>
						)}
					</div>
					<div id={`${id}-search`} data-slot="search" role="search" popover="auto">
						{slots.search?.()}
					</div>
				</>
			) : null}
			{slots.actions ? <div data-slot="actions">{slots.actions?.()}</div> : null}
		</header>
	);
}
