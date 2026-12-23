import { defineEmits, defineModel } from "@uxfront/unframework";
import {
	sliderRangeRecipe,
	sliderRecipe,
	sliderThumbRecipe,
	sliderTrackRecipe,
} from "virtual:styleframe";

import ISliderBase from "../headless/ISliderBase.uf.tsx";
import type { SliderProps } from "../types.ts";

// What `commit` reports. The type has to sit in this file, since not every target can read an event's
// type from another.
interface SliderCommit {
	value: number;
	start: number;
	end: number;
}

/**
 * The styled Slider: the headless Slider with the theme's four slider recipes. People pick a rough value
 * on a known scale, or a range with `range`, by dragging, with one press on the track or with the
 * keyboard. When the exact value matters, put an Input beside it.
 *
 * Bind `value`, or `start` and `end` with `range`, and save on `commit`, which fires once at the end of a
 * change. In a Field, bind its slot props: `id`, `ariaDescribedby`, `ariaInvalid`, `disabled` and `size`.
 * It has no `required`, since a native range input always has a value. It's as long as what holds it, so
 * a parent that shrinks to its content needs a width, and a vertical one's parent a height.
 */
export default function ISlider({
	id,
	name,
	min = 0,
	max = 100,
	step = 1,
	range = false,
	minGap = 0,
	orientation = "horizontal",
	marks = [],
	valueText,
	labels = { start: "Minimum", end: "Maximum" },
	disabled = false,
	size = "md",
	color = "primary",
	ariaLabel,
	ariaLabelledby,
	ariaDescribedby,
	ariaInvalid,
}: SliderProps) {
	/** The value. Bound or not, and it starts at `min`. */
	const value = defineModel<number>("value", { default: -9_007_199_254_740_991 });
	/** With `range`, the lowest of its two values. It starts at `min`. */
	const start = defineModel<number>("start", { default: -9_007_199_254_740_991 });
	/** With `range`, the highest of its two values. It starts at `max`. */
	const end = defineModel<number>("end", { default: 9_007_199_254_740_991 });
	const emit = defineEmits<{
		/** Once at the end of a change, when people let go of a thumb or press a key. Save on this one. */
		commit: [values: SliderCommit];
	}>();

	return (
		<ISliderBase
			class={sliderRecipe({ orientation, size, disabled: disabled ? "true" : "false" })}
			id={id}
			name={name}
			min={min}
			max={max}
			step={step}
			range={range}
			minGap={minGap}
			orientation={orientation}
			marks={marks}
			valueText={valueText}
			labels={labels}
			disabled={disabled}
			size={size}
			color={color}
			ariaLabel={ariaLabel}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			ariaInvalid={ariaInvalid}
			v-model:value={value.value}
			v-model:start={start.value}
			v-model:end={end.value}
			onCommit={(values: SliderCommit) => emit("commit", values)}
		>
			{{
				parts: () => (
					<>
						<span
							class={sliderTrackRecipe({ orientation, size })}
							data-slot="track"
							aria-hidden="true"
						>
							<span class={sliderRangeRecipe({ color, orientation })} data-slot="fill" />
						</span>
						{range ? (
							<span
								class={sliderThumbRecipe({ color, size })}
								data-slot="thumb"
								aria-hidden="true"
							/>
						) : null}
						<span class={sliderThumbRecipe({ color, size })} data-slot="thumb" aria-hidden="true" />
					</>
				),
			}}
		</ISliderBase>
	);
}
