import { computed, defineSlots, watch } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { hasLeft, holdFocus, returnFocus } from "../focus";
import type { HeldFocus } from "../focus.ts";
import type { ListBaseProps, ListItem, ListSlotItem } from "../types.ts";

// A `<ul>` or an `<ol>` with an `<li>` for each row, so screen readers say what the rows are and how
// many there are. `role="list"` keeps it a list in Safari, which drops the role from a list without
// bullets. It draws every `<li>` itself, since a component for a row would put Angular's host element
// between the list and its items.
//
// A part is there only when its field or its slot is given, and a slot is for every row. Everything
// that isn't a prop lands on the list. The styled List writes the same row through `item`, since a slot
// can't be handed on, so change both.
//
// It fires no events, and never moves focus to another row: that's the page's to do. On Astro, which
// runs no client code, it renders in full.
export default function IListBase<Item extends ListItem>({
	items,
	label,
	ariaLabelledby,
	element = "ul",
	current,
}: ListBaseProps<Item>) {
	const slots = defineSlots<{
		/** A picture or an icon before the text. Hide it from screen readers when it repeats the label. */
		media?(props: { item: ListSlotItem<Item> }): Element;
		/** The label, when it's more than text: your router's link or a `<button>`, which stretches over the row too. */
		labelContent?(props: { item: ListSlotItem<Item> }): Element;
		/** The description, when it's more than text. */
		description?(props: { item: ListSlotItem<Item> }): Element;
		/** The detail at the end of the row, when it's more than text, like a Badge. */
		meta?(props: { item: ListSlotItem<Item> }): Element;
		/** One or two buttons that act on the row, each named after it, like "Remove Ada Lovelace". */
		actions?(props: { item: ListSlotItem<Item> }): Element;
		/** Replaces everything in each row, for a styled list. */
		item?(props: { item: ListSlotItem<Item> }): Element;
	}>();
	// What a watcher reads is computed first, since Solid doesn't track a prop the page gave a condition.
	const rows = computed(() => items);
	let held: HeldFocus | undefined;

	function hold(event: FocusEvent) {
		held = holdFocus(event.currentTarget as HTMLElement, event.target as HTMLElement, items);
	}
	// Focus that people take away themselves is gone for good. The wait tells it from focus that a
	// change to the rows took, which is back by then.
	function release() {
		setTimeout(() => {
			if (held && hasLeft(held)) held = undefined;
		});
	}
	watch(
		() => rows.value,
		(next) => {
			if (held) returnFocus(held, next);
		},
		{ flush: "post" },
	);

	return (
		<component
			is={element === "ol" ? "ol" : "ul"}
			role="list"
			aria-label={ariaLabelledby ? undefined : label}
			aria-labelledby={ariaLabelledby}
			onFocusin={hold}
			onFocusout={release}
		>
			{items.map((item) => (
				<li key={item.id} data-slot="item" data-current={item.id === current ? "" : undefined}>
					{slots.item?.({ item }) ?? (
						<>
							{slots.media ? <div data-slot="media">{slots.media?.({ item })}</div> : null}
							<div data-slot="content">
								{/* Each branch has its own element: Solid reads a bare label in a branch once, and never again. */}
								{item.href ? (
									<div data-slot="label">
										<a
											data-slot="link"
											href={item.href}
											aria-current={item.id === current ? "page" : undefined}
										>
											{slots.labelContent?.({ item }) ?? item.label}
										</a>
									</div>
								) : (
									<div data-slot="label">{slots.labelContent?.({ item }) ?? item.label}</div>
								)}
								{slots.description || item.description ? (
									<div data-slot="description">
										{slots.description?.({ item }) ?? item.description}
									</div>
								) : null}
							</div>
							{slots.meta || item.meta ? (
								<div data-slot="meta">{slots.meta?.({ item }) ?? item.meta}</div>
							) : null}
							{slots.actions ? <div data-slot="actions">{slots.actions?.({ item })}</div> : null}
						</>
					)}
				</li>
			))}
		</component>
	);
}
