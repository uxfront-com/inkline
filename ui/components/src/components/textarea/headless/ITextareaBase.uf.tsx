import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

// The root: a single `<div>`, so the styled layer's `class`, `style` and data attributes fall
// through, around the control and its count.
export default function ITextareaBase() {
	const slots = defineSlots<{ default?(): Element }>();

	return <div>{slots.default?.()}</div>;
}
