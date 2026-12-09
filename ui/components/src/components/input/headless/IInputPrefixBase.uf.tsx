import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

// The `leading` part, before the value: an icon, or text like a currency or a unit. It's decorative, so
// assistive technologies skip it, and the label or the hint says what it says.
export default function IInputPrefixBase() {
	const slots = defineSlots<{ default?(): Element }>();

	return (
		<span data-slot="leading" aria-hidden="true">
			{slots.default?.()}
		</span>
	);
}
