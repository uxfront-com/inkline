import { defineSlots, isDev, onMounted, useTemplateRef, watch } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { isCountable, percent } from "../percent";
import type { ProgressBaseProps } from "../types.ts";

// A `<div>` with the role, since a restyled `<progress>` loses its name or its value in several
// screen readers. It always exposes a whole percentage, whatever unit `value` and `max` are in, and
// no value at all while nobody knows it. It keeps no state and isn't a live region: the page says
// what started and how it ended.
//
// The template calls `percent` itself, with no `computed` between them, since on Qwik a `computed`
// can miss a `value` that's first passed later.
//
// In development, it warns when nothing names it, and when `max` isn't a number it can count to.
export default function IProgressBase({
	value,
	max = 100,
	valueText,
	label,
	ariaLabelledby,
	ariaDescribedby,
	color,
	size,
}: ProgressBaseProps) {
	const slots = defineSlots<{
		/** Replaces the fill, for a styled bar. Keep its `data-slot="indicator"` and its `aria-hidden`. */
		indicator?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();

	onMounted(() => {
		if (isDev) {
			const el = root.value;
			if (el && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")) {
				console.warn(
					"[IProgress] has no name, so screen readers can't say what's in progress: point ariaLabelledby at visible text, or give it a label.",
					el,
				);
			}
		}
	});

	watch(
		() => max,
		() => {
			if (isDev) {
				if (!isCountable(max)) {
					console.warn(
						`[IProgress] has a max of ${max}, so it can't show a value: give it a number above 0.`,
					);
				}
			}
		},
		{ immediate: true },
	);

	return (
		<div
			ref={root}
			role="progressbar"
			aria-label={label}
			aria-labelledby={ariaLabelledby}
			aria-describedby={ariaDescribedby}
			aria-valuemin="0"
			aria-valuemax="100"
			aria-valuenow={percent(value, max)?.toString()}
			aria-valuetext={percent(value, max) === undefined ? undefined : valueText}
			data-indeterminate={percent(value, max) === undefined ? "" : undefined}
			data-color={color}
			data-size={size}
			style={{
				"--progress--value":
					percent(value, max) === undefined ? undefined : `${percent(value, max)}%`,
			}}
		>
			{slots.indicator?.() ?? <div data-slot="indicator" aria-hidden="true" />}
		</div>
	);
}
