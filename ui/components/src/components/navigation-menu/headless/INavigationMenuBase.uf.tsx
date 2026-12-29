import {
	computed,
	defineModel,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	useId,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IHamburgerMenuBase from "../../hamburger-menu/headless/IHamburgerMenuBase.uf.tsx";
import ILinkBase from "../../link/headless/ILinkBase.uf.tsx";
import { connectNavigation, disconnectNavigation, isFolded, setListOpen } from "../layer";
import type { NavigationMenuBaseProps, NavigationMenuLink } from "../types.ts";
import { currentPlace, emptySections, navigationView } from "../view";

// A named `<nav>` with a list of links, and a button for each section that opens a panel of more. It's
// not an ARIA menu: `Tab` goes through it like any other links, and the arrow keys stay the page's.
//
// There's one list for every screen. It and each panel are `popover="auto"`, opened by the browser from
// `popovertarget`, so every link can be reached before a script runs, and on Astro, which runs none. On
// a wide screen nobody opens the list, and CSS shows it in the page. `layer.ts` adds what the browser
// leaves out, and holds which sections are open in their buttons' `aria-expanded`.
//
// `role="list"` keeps a list one in Safari, which drops the role from a list without markers.
export default function INavigationMenuBase({
	items,
	label = "Main",
	current = "",
	menuLabel = "Menu",
	collapse = "md",
	color,
	variant,
	size,
}: NavigationMenuBaseProps) {
	// Whether the folded list is open. On a wide screen there's none to open, so it goes back to `false`.
	const open = defineModel<boolean>("open", { default: false });
	const slots = defineSlots<{
		/** Takes the place of a link, for your router's link or a picture. Set `aria-current="page"` on it when `current` is true. */
		item?(props: { item: NavigationMenuLink; current: boolean }): Element;
		/** Takes the place of the button that opens the folded list. Set its `popovertarget` and `aria-controls` to `controls`. */
		toggle?(props: { controls: string }): Element;
	}>();
	const id = useId();
	const root = useTemplateRef<HTMLElement>();
	const entries = computed(() => navigationView(items));
	const here = computed(() => currentPlace(entries.value, current));
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		open.value = connectNavigation(el, open.value);
		if (isDev) {
			if (!label.trim() && !el.hasAttribute("aria-labelledby"))
				console.warn(
					"[INavigationMenu] has no name. Give it a label, so people can tell it from the page's other navigations.",
					el,
				);
			for (const section of emptySections(entries.value))
				console.warn(
					`[INavigationMenu] The section "${section}" has no links. Leave it out, or make it a link with an href.`,
					el,
				);
		}
	});

	watch(
		() => open.value,
		(next) => {
			if (!element) return;
			if (next && !isFolded(element)) open.value = false;
			else setListOpen(element, next);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) disconnectNavigation(element);
		element = undefined;
	});

	return (
		<nav
			ref={root}
			aria-label={label}
			data-collapse={collapse}
			data-color={color}
			data-variant={variant}
			data-size={size}
		>
			<div data-slot="toggle">
				{slots.toggle?.({ controls: `${id}-list` }) ?? (
					<IHamburgerMenuBase
						ariaLabel={menuLabel}
						ariaControls={`${id}-list`}
						popovertarget={`${id}-list`}
						v-model:open={open.value}
					/>
				)}
			</div>
			{/* With `tabindex`, a press on plain text keeps focus in what's open, so `Escape` still knows
			    what to close, and `Tab` skips it. The list only has it while it's open, or a Dialog around
			    a closed one would start on it. */}
			<ul
				id={`${id}-list`}
				data-slot="list"
				role="list"
				popover="auto"
				tabindex={open.value ? -1 : undefined}
				onToggle={(event: ToggleEvent) => {
					// A panel's own `toggle` reaches here on the targets that listen on the page.
					if (element && event.target === event.currentTarget)
						open.value = event.newState === "open";
				}}
			>
				{entries.value.map((entry) => (
					<li key={entry.key} data-slot="item">
						{entry.link ? (
							(slots.item?.({ item: entry.link, current: entry.place === here.value }) ?? (
								<ILinkBase
									label={entry.link.label}
									href={entry.link.href}
									variant="standalone"
									aria-current={entry.place === here.value ? "page" : undefined}
								/>
							))
						) : (
							<>
								<button
									type="button"
									data-slot="trigger"
									popovertarget={`${id}-panel-${entry.place}`}
									aria-expanded="false"
									aria-current={here.value.startsWith(`${entry.place}-`) ? "true" : undefined}
								>
									{entry.label}
									<svg
										viewBox="0 0 16 16"
										width="16"
										height="16"
										fill="none"
										stroke="currentColor"
										stroke-width="1.5"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path d="m4 6 4 4 4-4" />
									</svg>
								</button>
								{/* Right after its button, so `Tab` goes from one into the other. */}
								<div
									id={`${id}-panel-${entry.place}`}
									data-slot="panel"
									popover="auto"
									tabindex="-1"
								>
									{entry.groups.map((group) => (
										<div key={group.place} data-slot="group">
											{/* Not a heading, or the site's menu would be in every page's outline. */}
											{group.label ? (
												<p id={`${id}-group-${group.place}`} data-slot="group-label">
													{group.label}
												</p>
											) : null}
											<ul
												data-slot="links"
												role="list"
												aria-labelledby={group.label ? `${id}-group-${group.place}` : undefined}
											>
												{group.links.map((row) => (
													<li key={row.place}>
														{slots.item?.({
															item: row.link,
															current: row.place === here.value,
														}) ?? (
															<ILinkBase
																label={row.link.label}
																href={row.link.href}
																variant="standalone"
																aria-current={row.place === here.value ? "page" : undefined}
															/>
														)}
														{row.link.description ? (
															<p data-slot="description">{row.link.description}</p>
														) : null}
													</li>
												))}
											</ul>
										</div>
									))}
								</div>
							</>
						)}
					</li>
				))}
			</ul>
		</nav>
	);
}
