import {
	defineEmits,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	useTemplateRef,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { connectReset, RESET_EVENT } from "../radios";
import type { ToggleGroupBaseProps } from "../types.ts";

// The group: a `<div>` with a role and a name around its items. With one on it's a `radiogroup` of
// `IToggleGroupRadioBase`, and with `multiple` a `group` of `IToggleGroupButtonBase`. It holds no
// state: what's on lives in the component around it.
//
// `formReset` fires once the form its radios are in has been reset, so that component can put its first
// value back. Buttons send nothing with a form, so with `multiple` a reset leaves them alone.
export default function IToggleGroupBase({
	multiple = false,
	label,
	ariaLabelledby,
	ariaDescribedby,
}: ToggleGroupBaseProps) {
	const emit = defineEmits<{ formReset: [] }>();
	const slots = defineSlots<{ default?(): Element }>();
	const root = useTemplateRef<HTMLDivElement>();
	let listening: AbortController | undefined;

	onMounted(() => {
		const element = root.value;
		if (element && !multiple) {
			listening = connectReset(element);
			element.addEventListener(RESET_EVENT, () => emit("formReset"), {
				signal: listening.signal,
			});
		}
		if (isDev) {
			if (!label?.trim() && !ariaLabelledby) {
				console.warn(
					"[IToggleGroup] has no accessible name: give it a `label` that says what it sets, or `ariaLabelledby`.",
					element,
				);
			}
			// Only the styled group has `iconOnly`, but `inkline add` copies its file into apps, where
			// `isDev` fails the type check without Node's types. So the check is here.
			if (
				element?.hasAttribute("data-icon-only") &&
				element.querySelector('[data-slot="item"]:not(:has([data-slot="leading"] > *))')
			) {
				console.warn(
					"[IToggleGroup] is `iconOnly` and an item has nothing in `leading`, so it looks empty: give each one an icon.",
					element,
				);
			}
		}
	});
	onUnmounted(() => listening?.abort());

	return (
		<div
			ref={root}
			role={multiple ? "group" : "radiogroup"}
			aria-label={ariaLabelledby ? undefined : label}
			aria-labelledby={ariaLabelledby}
			aria-describedby={ariaDescribedby}
		>
			{slots.default?.()}
		</div>
	);
}
