import { defineSlots, isDev, onMounted, useTemplateRef } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { RadioGroupBaseProps } from "../types.ts";

// The radio group: a `<fieldset>` named by its `<legend>`, with an optional hint and error message
// before the radios. It holds no state: the selected value lives on the styled `IRadioGroup`, and
// mutual exclusivity comes from the radios sharing a native `name`.
//
// The fieldset takes `role="radiogroup"`, since ARIA allows `aria-invalid` and `aria-readonly` on it
// and not on a fieldset's own `group` role. `aria-labelledby` names it from its legend outright, so
// the name doesn't depend on each browser's fieldset naming. The ids of the legend, hint and error
// come from `name`, so the markup is the same on the server, on the client and in every snapshot.
// The error sets `aria-invalid`, and the hint and error join the consumer's `ariaDescribedby`.
//
// In development, it warns once it's mounted when its legend is empty.
export default function IRadioGroupBase({
	id,
	name,
	legend,
	hint,
	error,
	disabled = false,
	readonly = false,
	ariaDescribedby,
}: RadioGroupBaseProps) {
	const slots = defineSlots<{ default?(): Element }>();
	const fieldset = useTemplateRef<HTMLFieldSetElement>();

	onMounted(() => {
		if (isDev) {
			if (!legend?.trim()) {
				console.warn(
					"[IRadioGroup] has no legend: give it one that asks the question its radios answer.",
					fieldset.value,
				);
			}
		}
	});

	return (
		<fieldset
			ref={fieldset}
			role="radiogroup"
			id={id}
			disabled={disabled}
			aria-labelledby={`${name}-legend`}
			aria-invalid={error ? "true" : undefined}
			aria-readonly={readonly ? "true" : undefined}
			aria-describedby={
				`${hint ? `${name}-hint ` : ""}${error ? `${name}-error ` : ""}${ariaDescribedby ?? ""}`.trim() ||
				undefined
			}
		>
			<legend id={`${name}-legend`} data-slot="legend">
				{legend}
			</legend>
			{hint ? (
				<p id={`${name}-hint`} data-slot="hint">
					{hint}
				</p>
			) : null}
			{error ? (
				<p id={`${name}-error`} data-slot="error">
					{error}
				</p>
			) : null}
			{slots.default?.()}
		</fieldset>
	);
}
