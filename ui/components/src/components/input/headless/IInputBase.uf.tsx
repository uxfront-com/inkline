import { defineSlots, onMounted, onUnmounted, ref, useTemplateRef } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { InputBaseProps } from "../types.ts";

/** What a press reaches without the field moving focus: the control itself, and anything focusable. */
const FOCUSABLE = "input, textarea, button, a[href], select, [tabindex]";

// The field's shell, around the control and its parts. A press on its icons, addons or padding
// focuses the control, as a press on the control would. It's on mousedown, which it cancels, so a
// control that already has focus keeps it, without a blur that would run its validation. A press on
// the control, or on a button among its actions, does what it always does. The listener is added
// once it's mounted, since the shell itself isn't a control people reach with the keyboard.
export default function IInputBase({ id }: InputBaseProps) {
	const slots = defineSlots<{ default?(): Element }>();
	const shell = useTemplateRef<HTMLDivElement>();
	const listening = ref<AbortController | null>(null);

	onMounted(() => {
		const el = shell.value;
		if (!el) return;
		const presses = new AbortController();
		el.addEventListener(
			"mousedown",
			(event) => {
				if ((event.target as HTMLElement).closest(FOCUSABLE)) return;
				event.preventDefault();
				el.querySelector<HTMLElement>('[data-slot="control"]')?.focus();
			},
			{ signal: presses.signal },
		);
		listening.value = presses;
	});

	onUnmounted(() => listening.value?.abort());

	return (
		<div ref={shell} id={id}>
			{slots.default?.()}
		</div>
	);
}
