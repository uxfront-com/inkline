import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { listRecipe } from "virtual:styleframe";

import IListBase from "../headless/IListBase.uf.tsx";
import type { ListItem, ListProps, ListSlotItem } from "../types.ts";

/**
 * The styled List: the headless one with the theme's list recipe. It shows things of one kind in rows,
 * like members or messages. A row with an `href` is a link all over, and its `actions` stay buttons of
 * their own. For your router's link, or a button that opens something on the same page, fill
 * `labelContent`. `data-size` shows the size in effect, `md` by default.
 *
 * It writes each row itself, like the headless one, since a slot can't be handed on. Change both.
 */
export default function IList<Item extends ListItem>({
	items,
	label,
	ariaLabelledby,
	element = "ul",
	current,
	size = "md",
	divided = false,
}: ListProps<Item>) {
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
	}>();

	return (
		<IListBase
			class={listRecipe({ size, divided })}
			data-size={size}
			data-divided={divided ? "" : undefined}
			items={items}
			label={label}
			ariaLabelledby={ariaLabelledby}
			element={element}
			current={current}
		>
			{{
				item: (scope) => (
					<>
						{slots.media ? (
							<div data-slot="media">{slots.media?.({ item: scope.item })}</div>
						) : null}
						<div data-slot="content">
							{/* Each branch has its own element: Solid reads a bare label in a branch once, and never again. */}
							{scope.item.href ? (
								<div data-slot="label">
									<a
										data-slot="link"
										href={scope.item.href}
										aria-current={scope.item.id === current ? "page" : undefined}
									>
										{slots.labelContent?.({ item: scope.item }) ?? scope.item.label}
									</a>
								</div>
							) : (
								<div data-slot="label">
									{slots.labelContent?.({ item: scope.item }) ?? scope.item.label}
								</div>
							)}
							{slots.description || scope.item.description ? (
								<div data-slot="description">
									{slots.description?.({ item: scope.item }) ?? scope.item.description}
								</div>
							) : null}
						</div>
						{slots.meta || scope.item.meta ? (
							<div data-slot="meta">{slots.meta?.({ item: scope.item }) ?? scope.item.meta}</div>
						) : null}
						{slots.actions ? (
							<div data-slot="actions">{slots.actions?.({ item: scope.item })}</div>
						) : null}
					</>
				),
			}}
		</IListBase>
	);
}
