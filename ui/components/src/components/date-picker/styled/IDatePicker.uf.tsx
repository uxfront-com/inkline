import { computed, defineModel, defineSlots, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { datePickerRecipe } from "virtual:styleframe";

import ICalendar from "../../calendar/styled/ICalendar.uf.tsx";
import type { DateRange } from "../../calendar/types.ts";
import IPopover from "../../popover/styled/IPopover.uf.tsx";
import IDatePickerBase from "../headless/IDatePickerBase.uf.tsx";
import { calendarSize, labelsFor, roundsOf } from "../state";
import type { DatePickerProps } from "../types.ts";
import { fieldClass } from "./fieldClass";

/**
 * The styled Date Picker: the headless Date Picker with the theme's recipes, an `ICalendar` and an
 * `IPopover`. People type a date in their language's order, or pick it from the calendar, and a line
 * under the field says the date in words, or what's wrong with it.
 *
 * `value` binds a date as `YYYY-MM-DD`, or `{ start, end }` with `range`, and a form sends the same
 * text under `name`. It's `""` while the text isn't a date people may pick. Every attribute the Date
 * Picker doesn't declare, its `class` and `style` included, lands on the root, which mirrors `size`
 * and `range` as `data-size` and `data-range`.
 */
export default function IDatePicker({
	id,
	name,
	form,
	range = false,
	min,
	max,
	unavailable,
	acrossUnavailable = false,
	today,
	locale = "en-US",
	firstDay,
	months = 1,
	caption = "text",
	required = false,
	disabled = false,
	readonly = false,
	color,
	variant,
	size = "md",
	ariaLabel,
	ariaLabelledby,
	ariaDescribedby,
	ariaInvalid = false,
	labels,
}: DatePickerProps) {
	/** The date as `YYYY-MM-DD`, or a `DateRange` with `range`. It's `""` for none, and while the text isn't a date people may pick. */
	const value = defineModel<string | DateRange>("value", { default: "" });
	const slots = defineSlots<{
		/** The icon in the button that opens the calendar. */
		icon?(): Element;
	}>();
	const picked = ref<string | DateRange>("");
	const month = ref("");
	const words = computed(() => labelsFor(labels));

	return (
		<IDatePickerBase
			class={datePickerRecipe({ size })}
			classes={{ field: fieldClass({ color, variant, size }) }}
			id={id}
			name={name}
			form={form}
			range={range}
			min={min}
			max={max}
			unavailable={unavailable}
			acrossUnavailable={acrossUnavailable}
			today={today}
			locale={locale}
			required={required}
			disabled={disabled}
			readonly={readonly}
			size={size}
			ariaLabel={ariaLabel}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			ariaInvalid={ariaInvalid}
			labels={labels}
			v-model:value={value.value}
			v-model:picked={picked.value}
			v-model:month={month.value}
		>
			{{
				icon: slots.icon,
				popup: ({ round }) => (
					<IPopover id={`${id}-popup`} title={words.value.open} closeLabel={words.value.close}>
						{roundsOf(round).map((turn) => (
							<ICalendar
								key={turn.id}
								label={words.value.open}
								range={range}
								min={min}
								max={max}
								unavailable={unavailable}
								acrossUnavailable={acrossUnavailable}
								today={today}
								locale={locale}
								firstDay={firstDay}
								months={months}
								caption={caption}
								size={calendarSize(size)}
								labels={labels}
								v-model:value={picked.value}
								v-model:month={month.value}
							/>
						))}
					</IPopover>
				),
			}}
		</IDatePickerBase>
	);
}
