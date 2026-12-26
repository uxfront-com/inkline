import {
	computed,
	defineModel,
	defineSlots,
	onMounted,
	onUnmounted,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { announce, prepareAnnouncer, releaseAnnouncer } from "../../../announcer/announcer";
import { pressOf, stillAsked } from "../press";
import type { Press } from "../press.ts";
import { fillPage, paginationRow } from "../range";
import type { PaginationBaseProps } from "../types.ts";
import IPaginationButtonBase from "./IPaginationButtonBase.uf.tsx";
import IPaginationLinkBase from "./IPaginationLinkBase.uf.tsx";

// A `<nav>` around one list of controls: Previous, the pages and Next. With an `href` each is a link,
// and without one a button that changes `page`. `role="list"` keeps it a list in Safari, which drops the
// role from a list without bullets.
//
// Everything passed to it lands on the `<nav>`, a router's click listener included. The default slot
// replaces the items of the list, and a control in it works like the ones here, by its `data-page`.
//
// On Astro, which runs no client code, the links work and the buttons do nothing.
export default function IPaginationBase({
	pages,
	hasNext = false,
	href,
	siblings = 1,
	label = "Pagination",
	previousLabel = "Previous",
	nextLabel = "Next",
	pageLabel = "Page {page}",
	changedLabel = "Page {page}",
}: PaginationBaseProps) {
	const page = defineModel<number>("page", { default: 1 });
	const slots = defineSlots<{
		/** The items of the list, when you draw your own from the two item parts. */
		default?(): Element;
	}>();
	const root = useTemplateRef<HTMLElement>();
	const row = computed(() => paginationRow(page.value, pages, hasNext, siblings));

	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	/** The control of the click that's on its way. */
	let press: Press | undefined;
	/** The pages people pressed and haven't got yet. Focus can't say, since Safari gives a button none. */
	let asked: Array<number> = [];
	/** The control that has focus, or had it until the row changed a moment ago. */
	let held: HTMLElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		// The live region has to be in the page before it's needed, and one of these comes before a press.
		el.addEventListener("focusin", (event) => {
			prepareAnnouncer(el);
			held = event.target as HTMLElement;
		});
		// Focus that people take away themselves is gone for good. The wait tells it from focus that a
		// change to the row took, which is back by then.
		el.addEventListener("focusout", () => {
			setTimeout(() => {
				if (!el.contains(document.activeElement)) held = undefined;
			});
		});
		el.addEventListener("pointerdown", () => prepareAnnouncer(el));
		// A press is noted on its way in, since a router's own listener on the root may change the page
		// before this component's turn.
		el.addEventListener(
			"click",
			(event) => {
				press = pressOf(event);
				if (press) asked = [...asked, press.page];
				// Voice control and some screen readers click with neither of the two above.
				prepareAnnouncer(el);
			},
			{ capture: true },
		);
		// The page changes only once the click is back at the root. Any sooner, and a press that reaches
		// the last page would turn Next off before Next gets the click.
		el.addEventListener("click", () => {
			if (press && !press.link && press.page !== page.value) page.value = press.page;
		});
	});
	onUnmounted(() => {
		if (element) releaseAnnouncer(element);
	});

	watch(
		() => row.value.page,
		(next) => {
			// A page keeps its element when the row around it changes, but one that has to move loses its
			// focus on the way.
			if (held?.isConnected && document.activeElement === document.body) {
				held.focus({ preventScroll: true });
			}
			const wasAsked = asked.includes(next);
			asked = stillAsked(asked, next);
			if (wasAsked && changedLabel && element) {
				announce(element, fillPage(changedLabel, next, row.value.pages));
			}
		},
		{ flush: "post" },
	);

	return (
		<nav ref={root} aria-label={label}>
			<ul data-slot="list" role="list">
				{slots.default?.() ?? (
					<>
						<li data-slot="item">
							{href === undefined ? (
								<IPaginationButtonBase
									kind="previous"
									page={row.value.page - 1}
									label={previousLabel}
									disabled={row.value.atStart}
								/>
							) : (
								<IPaginationLinkBase
									kind="previous"
									page={row.value.page - 1}
									label={previousLabel}
									disabled={row.value.atStart}
									href={fillPage(href, row.value.page - 1, row.value.pages)}
								/>
							)}
						</li>
						{row.value.entries.map((entry) => (
							<li
								key={entry.key}
								data-slot="item"
								aria-hidden={entry.kind === "gap" ? "true" : undefined}
							>
								{entry.kind === "gap" ? (
									<span data-slot="ellipsis">…</span>
								) : (
									<>
										{href === undefined ? (
											<IPaginationButtonBase
												kind="page"
												page={entry.page}
												label={String(entry.page)}
												ariaLabel={fillPage(pageLabel, entry.page, row.value.pages)}
												current={entry.page === row.value.page}
											/>
										) : (
											<IPaginationLinkBase
												kind="page"
												page={entry.page}
												label={String(entry.page)}
												ariaLabel={fillPage(pageLabel, entry.page, row.value.pages)}
												current={entry.page === row.value.page}
												href={fillPage(href, entry.page, row.value.pages)}
											/>
										)}
									</>
								)}
							</li>
						))}
						<li data-slot="item">
							{href === undefined ? (
								<IPaginationButtonBase
									kind="next"
									page={row.value.page + 1}
									label={nextLabel}
									disabled={row.value.atEnd}
								/>
							) : (
								<IPaginationLinkBase
									kind="next"
									page={row.value.page + 1}
									label={nextLabel}
									disabled={row.value.atEnd}
									href={fillPage(href, row.value.page + 1, row.value.pages)}
								/>
							)}
						</li>
					</>
				)}
			</ul>
		</nav>
	);
}
