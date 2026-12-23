import { computed, defineSlots, isDev, onMounted, useTemplateRef } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { BadgeBaseProps } from "../types.ts";

// A plain `<span>` with only `<span>` parts, so it's valid in a button, a heading and a paragraph. It
// has no role, so screen readers read it as part of what holds it, and it's no live region, since a
// bare number read out on its own says nothing: the page announces a change that matters.
//
// The accessible label is hidden text rather than an `aria-label`, which an element with no role
// isn't allowed to have. It's read in place of the label, which is then hidden from screen readers.
//
// The default slot has a fallback only when there's a `label`. On the server, Qwik keeps the fallback
// of a filled slot in a `<q:template>` after the badge, and refuses that one in a `<button>`. So the
// styled badge, which always fills this slot, passes no `label` here. `hasLabel` is a value of its own,
// since Solid renders a `label` that a condition tests only once, and a count that changes would stay.
export default function IBadgeBase({
	label,
	accessibleLabel,
	iconOnly = false,
	color,
	variant,
	size,
}: BadgeBaseProps) {
	const slots = defineSlots<{ default?(): Element; leading?(): Element }>();
	const hasLabel = computed(() => label !== undefined);
	const root = useTemplateRef<HTMLSpanElement>();

	onMounted(() => {
		if (isDev) {
			const el = root.value;
			const text = [...(el?.querySelectorAll(':scope > :not([data-slot="leading"])') ?? [])];
			if (!text.some((part) => part.textContent?.trim())) {
				console.warn(
					"[IBadge] has no text, so screen readers can't say what it means: give it a label, even when it only shows an icon.",
					el,
				);
			}
			if (iconOnly && !el?.querySelector(':scope > [data-slot="leading"]')) {
				console.warn(
					"[IBadge] is iconOnly without an icon, so it shows nothing: give it one in the leading slot.",
					el,
				);
			}
		}
	});

	return (
		<span
			ref={root}
			data-color={color}
			data-variant={variant}
			data-size={size}
			data-icon-only={iconOnly ? "" : undefined}
		>
			{slots.leading ? (
				<span data-slot="leading" aria-hidden="true">
					{slots.leading?.()}
				</span>
			) : null}
			<span data-slot="label" aria-hidden={accessibleLabel ? "true" : undefined}>
				{hasLabel.value ? <>{slots.default?.() ?? label}</> : <>{slots.default?.()}</>}
			</span>
			{accessibleLabel ? <span data-slot="accessible-label">{accessibleLabel}</span> : null}
		</span>
	);
}
