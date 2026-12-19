import {
	defineEmits,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import ITagBase from "../../tag/headless/ITagBase.uf.tsx";
import { fillLabel } from "../label";
import { connectGroup, disconnectGroup, pressedTag, settleGroup } from "../removal";
import type { TagGroupBaseProps, TagGroupItem } from "../types.ts";

// `remove`'s payload, declared here since the compiler reads only a local type for it. It has the
// same fields as `TagGroupItem`.
interface RemovedTag {
	value: string;
	label: string;
	href?: string;
	disabled?: boolean;
	readonly?: boolean;
}

// A named list of Tags: a `<ul>` with an `<li>` per tag, so screen readers say what the tags are and
// how many there are, like "list, Labels, 3 items". `role="list"` keeps it a list in Safari, which
// drops the role from a list without bullets. With no tags, the empty state takes the list's place.
//
// The group never removes a tag. A remove button fires `remove` with its tag's entry, and the tag
// stays until `tags` drops it. `removal.ts` then moves focus and announces what went. It listens on
// the root, and finds what was pressed by `data-slot="remove"`, so an `item` that replaces the whole
// tag still removes as long as its button keeps that `data-slot`.
//
// The name and the description land on the list, and every other attribute on the root. On Astro,
// which runs no client code, the group renders in full, and its remove buttons do nothing.
export default function ITagGroupBase({
	tags,
	label,
	ariaLabelledby,
	ariaDescribedby,
	size,
	removable = false,
	disabled = false,
	readonly = false,
	removeLabel = "Remove {label}",
	removedLabel = "{label} removed",
	emptyLabel = "No tags",
	fallbackFocus,
}: TagGroupBaseProps) {
	const emit = defineEmits<{ remove: [tag: RemovedTag] }>();
	const slots = defineSlots<{
		/** A tag's label, when it's more than plain text, or your router's link. */
		tag?(props: { tag: TagGroupItem }): Element;
		/** An icon before a tag's label, hidden from assistive technologies. */
		leading?(props: { tag: TagGroupItem }): Element;
		/** Replaces each whole tag, for a styled group. Keep the remove button's `data-slot="remove"`. */
		item?(props: {
			tag: TagGroupItem;
			removable: boolean;
			removeLabel: string;
			disabled: boolean;
			readonly: boolean;
		}): Element;
		/** What the group shows when it has no tags, in place of `emptyLabel`. */
		empty?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		const signal = connectGroup(el, tags);
		el.addEventListener(
			"click",
			(event) => {
				const tag = pressedTag(el, event.target as HTMLElement | null);
				if (tag) emit("remove", tag);
			},
			{ signal },
		);
		if (isDev) {
			if (!label && !ariaLabelledby) {
				console.warn(
					"[ITagGroup] has no name, so screen readers can't say what its tags are: give it a label, or ariaLabelledby.",
					el,
				);
			}
		}
	});

	// Once the new tags are in the page, so focus can land on what's left.
	watch(
		() => tags,
		() => {
			if (element) settleGroup(element, tags, removedLabel, fallbackFocus);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) disconnectGroup(element);
		element = undefined;
	});

	return (
		<div ref={root} data-size={size}>
			{tags.length > 0 ? (
				<ul
					data-slot="list"
					role="list"
					aria-label={label}
					aria-labelledby={ariaLabelledby}
					aria-describedby={ariaDescribedby}
				>
					{tags.map((tag) => (
						<li key={tag.value} data-slot="item">
							{slots.item?.({
								tag,
								removable,
								removeLabel: fillLabel(removeLabel, tag.label),
								disabled: disabled || !!tag.disabled,
								readonly: readonly || !!tag.readonly,
							}) ??
								(slots.leading ? (
									<ITagBase
										label={tag.label}
										size={size}
										href={tag.href}
										removable={removable}
										removeLabel={fillLabel(removeLabel, tag.label)}
										disabled={disabled || !!tag.disabled}
										readonly={readonly || !!tag.readonly}
									>
										{{
											default: () => <>{slots.tag?.({ tag }) ?? tag.label}</>,
											leading: () => <>{slots.leading?.({ tag })}</>,
										}}
									</ITagBase>
								) : (
									<ITagBase
										label={tag.label}
										size={size}
										href={tag.href}
										removable={removable}
										removeLabel={fillLabel(removeLabel, tag.label)}
										disabled={disabled || !!tag.disabled}
										readonly={readonly || !!tag.readonly}
									>
										{{
											default: () => <>{slots.tag?.({ tag }) ?? tag.label}</>,
										}}
									</ITagBase>
								))}
						</li>
					))}
				</ul>
			) : (
				// Focus can land here once the last tag has gone, and it never joins the tab order.
				<p data-slot="empty" tabindex="-1">
					{slots.empty?.() ?? emptyLabel}
				</p>
			)}
		</div>
	);
}
