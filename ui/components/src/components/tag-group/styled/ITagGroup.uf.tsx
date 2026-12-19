import { defineEmits, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { tagGroupRecipe } from "virtual:styleframe";

import ITag from "../../tag/styled/ITag.uf.tsx";
import ITagGroupBase from "../headless/ITagGroupBase.uf.tsx";
import type { TagGroupItem, TagGroupProps } from "../types.ts";

// `remove`'s payload, declared here since the compiler reads only a local type for it. It has the
// same fields as `TagGroupItem`.
interface RemovedTag {
	value: string;
	label: string;
	href?: string;
	disabled?: boolean;
	readonly?: boolean;
}

/**
 * The styled Tag Group: the headless group with the theme's tag group recipe, and a styled `ITag`
 * for each tag. It's a named list of tags that wraps onto as many rows as it needs. A remove button
 * fires `remove`, and once `tags` drops the tag, focus moves to the next tag and the group announces
 * what went. `data-size` shows the size in effect, `md` by default.
 */
export default function ITagGroup({
	tags,
	label,
	ariaLabelledby,
	ariaDescribedby,
	size = "md",
	removable = false,
	disabled = false,
	readonly = false,
	removeLabel = "Remove {label}",
	removedLabel = "{label} removed",
	emptyLabel = "No tags",
	fallbackFocus,
}: TagGroupProps) {
	const emit = defineEmits<{ remove: [tag: RemovedTag] }>();
	const slots = defineSlots<{
		/** A tag's label, when it's more than plain text, or your router's link. */
		tag?(props: { tag: TagGroupItem }): Element;
		/** An icon before a tag's label, hidden from assistive technologies. */
		leading?(props: { tag: TagGroupItem }): Element;
		/** What the group shows when it has no tags, in place of `emptyLabel`. */
		empty?(): Element;
	}>();

	return (
		<ITagGroupBase
			class={tagGroupRecipe({ size })}
			tags={tags}
			label={label}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			size={size}
			removable={removable}
			disabled={disabled}
			readonly={readonly}
			removeLabel={removeLabel}
			removedLabel={removedLabel}
			emptyLabel={emptyLabel}
			fallbackFocus={fallbackFocus}
			onRemove={(tag: RemovedTag) => emit("remove", tag)}
		>
			{{
				item: (item: {
					tag: TagGroupItem;
					removable: boolean;
					removeLabel: string;
					disabled: boolean;
					readonly: boolean;
				}) =>
					slots.leading ? (
						<ITag
							label={item.tag.label}
							size={size}
							href={item.tag.href}
							removable={item.removable}
							removeLabel={item.removeLabel}
							disabled={item.disabled}
							readonly={item.readonly}
						>
							{{
								default: () => <>{slots.tag?.({ tag: item.tag }) ?? item.tag.label}</>,
								leading: () => <>{slots.leading?.({ tag: item.tag })}</>,
							}}
						</ITag>
					) : (
						<ITag
							label={item.tag.label}
							size={size}
							href={item.tag.href}
							removable={item.removable}
							removeLabel={item.removeLabel}
							disabled={item.disabled}
							readonly={item.readonly}
						>
							{{
								default: () => <>{slots.tag?.({ tag: item.tag }) ?? item.tag.label}</>,
							}}
						</ITag>
					),
				empty: slots.empty,
			}}
		</ITagGroupBase>
	);
}
