import { defineEmits, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { tagRecipe } from "virtual:styleframe";

import ITagBase from "../headless/ITagBase.uf.tsx";
import type { TagProps } from "../types.ts";

/**
 * The styled Tag: the headless tag with the theme's tag recipe. It's a label for what something is
 * about, which people can remove, or follow as a link. `leading` takes an icon, which is decorative,
 * and `remove` the remove button's icon. `data-size` shows the size in effect, `md` by default.
 */
export default function ITag({
	label,
	size = "md",
	href,
	removable = false,
	removeLabel,
	disabled = false,
	readonly = false,
}: TagProps) {
	const emit = defineEmits<{ remove: [] }>();
	const slots = defineSlots<{
		default?(): Element;
		leading?(): Element;
		remove?(): Element;
	}>();

	return (
		<ITagBase
			class={tagRecipe({ size })}
			label={label}
			size={size}
			href={href}
			removable={removable}
			removeLabel={removeLabel}
			disabled={disabled}
			readonly={readonly}
			onRemove={() => emit("remove")}
		>
			{{
				default: () => <>{slots.default?.() ?? label}</>,
				leading: slots.leading,
				remove: slots.remove,
			}}
		</ITagBase>
	);
}
