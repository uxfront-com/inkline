import { computed, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { PlaceholderBaseProps } from "../types.ts";

// A plain `<div>` with no role, so screen readers read the label as text, and say nothing without one.
// It has no `aria-label`, which ARIA doesn't allow there. The label's `<span>` is always there, since
// on Angular and Qwik a component can't tell whether its default slot was filled. The fallback and
// `hasLabel` work as in `IBadgeBase`.
export default function IPlaceholderBase({ label }: PlaceholderBaseProps) {
	const slots = defineSlots<{ default?(): Element }>();
	const hasLabel = computed(() => label !== undefined);

	return (
		<div>
			<span data-slot="label">
				{hasLabel.value ? <>{slots.default?.() ?? label}</> : <>{slots.default?.()}</>}
			</span>
		</div>
	);
}
