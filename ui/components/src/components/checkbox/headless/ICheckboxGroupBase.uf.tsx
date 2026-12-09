import { defineSlots, isDev, onMounted, useTemplateRef } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { CheckboxGroupBaseProps } from "../types.ts";

// The group's `<fieldset>`, whose first child is the `<legend>` that names it, so it has the `group`
// role and the legend as its name. The default slot fills the legend, and falls back to `legend`.
// It holds no selection: the boxes go in the `options` slot, and the styled `ICheckboxGroup` keeps
// their value. `disabled` disables the `<fieldset>`, which disables
// every box inside it, and `ariaInvalid` and `ariaDescribedby` describe the whole group.
//
// In development, it warns once it's mounted when nothing names it: no legend text, no `aria-label`
// and no `aria-labelledby`.
export default function ICheckboxGroupBase({
	id,
	legend,
	disabled = false,
	ariaDescribedby,
	ariaInvalid = false,
}: CheckboxGroupBaseProps) {
	const slots = defineSlots<{ default?(): Element; options?(): Element }>();
	const fieldset = useTemplateRef<HTMLFieldSetElement>();

	onMounted(() => {
		if (isDev) {
			const el = fieldset.value;
			const named =
				el?.querySelector(":scope > legend")?.textContent?.trim() ||
				el?.hasAttribute("aria-label") ||
				el?.hasAttribute("aria-labelledby");
			if (el && !named) {
				console.warn(
					"[ICheckboxGroup] has no accessible name: give it a legend that says what its options are for.",
					el,
				);
			}
		}
	});

	return (
		<fieldset
			ref={fieldset}
			id={id}
			disabled={disabled}
			aria-describedby={ariaDescribedby}
			aria-invalid={ariaInvalid ? "true" : undefined}
		>
			<legend data-slot="legend">{slots.default?.() ?? legend}</legend>
			{slots.options?.()}
		</fieldset>
	);
}
