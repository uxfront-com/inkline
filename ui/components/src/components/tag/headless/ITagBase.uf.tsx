import { defineEmits, defineSlots, isDev, onMounted, useTemplateRef } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { TagBaseProps } from "../types.ts";

// A plain `<span>`, with no role, so a screen reader reads the tag as text. Only its link and its
// remove button are interactive, and they're siblings, never one inside the other. A part renders
// only when it's given, so the same props always render the same markup.
//
// `remove` fires when the remove button is pressed, and the tag stays until whatever owns it takes it
// away. A disabled or read-only tag has no remove button, so it never fires then.
export default function ITagBase({
	label,
	size,
	href,
	removable = false,
	removeLabel,
	disabled = false,
	readonly = false,
}: TagBaseProps) {
	const emit = defineEmits<{ remove: [] }>();
	const slots = defineSlots<{
		default?(): Element;
		leading?(): Element;
		remove?(): Element;
	}>();
	const root = useTemplateRef<HTMLSpanElement>();

	onMounted(() => {
		if (isDev) {
			if (removable && !label) {
				console.warn(
					"[ITag] is removable without a label, so its remove button can't say what it removes: give it a label.",
					root.value,
				);
			}
		}
	});

	return (
		<span
			ref={root}
			data-size={size}
			data-disabled={disabled ? "" : undefined}
			data-readonly={readonly ? "" : undefined}
		>
			{slots.leading ? (
				<span data-slot="leading" aria-hidden="true">
					{slots.leading?.()}
				</span>
			) : null}
			<span data-slot="label">
				{href ? (
					// A disabled link loses its href, so it can't be followed, and keeps its role.
					<a
						href={disabled ? undefined : href}
						role={disabled ? "link" : undefined}
						aria-disabled={disabled ? "true" : undefined}
					>
						{slots.default?.() ?? label}
					</a>
				) : (
					(slots.default?.() ?? label)
				)}
			</span>
			{removable && !disabled && !readonly ? (
				<button
					data-slot="remove"
					type="button"
					aria-label={removeLabel ?? (label ? `Remove ${label}` : "Remove")}
					onClick={() => emit("remove")}
				>
					{slots.remove?.() ?? (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							aria-hidden="true"
						>
							<path d="M18 6 6 18M6 6l12 12" />
						</svg>
					)}
				</button>
			) : null}
		</span>
	);
}
