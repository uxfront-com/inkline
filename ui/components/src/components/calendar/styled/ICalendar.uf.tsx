import { defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { calendarRecipe } from "virtual:styleframe";

import ICalendarBase from "../headless/ICalendarBase.uf.tsx";
import type { CalendarProps, DateRange } from "../types.ts";

/**
 * The styled Calendar: the headless Calendar with the theme's calendar recipe. People pick a date, or
 * the two ends of a range, from one or two months of days, and hear and see why a day can't be picked.
 * Its look goes through the `--calendar--…` tokens, so one class on it restyles every part.
 *
 * `value` binds a date as `YYYY-MM-DD`, or `{ start, end }` with `range`, and `month` binds the first
 * month shown. A date is text with no time and no time zone, so it never shifts by a day. Every
 * attribute the Calendar doesn't declare, its `class` and `style` included, lands on the root, which
 * mirrors `size` and `range` as `data-size` and `data-range`.
 */
export default function ICalendar({
	label,
	ariaLabelledby,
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
	readonly = false,
	disabled = false,
	variant,
	size = "md",
	labels,
}: CalendarProps) {
	/** The picked date, as `YYYY-MM-DD`, or a `DateRange` with `range`. */
	const value = defineModel<string | DateRange>("value", { default: "" });
	/** Any date in the first month shown. It reports the first day of the month people turn to. */
	const month = defineModel<string>("month", { default: "" });
	const slots = defineSlots<{
		/** The icon of the button to the month before. It mirrors right to left. */
		previous?(): Element;
		/** The icon of the button to the month after. */
		next?(): Element;
	}>();

	return (
		<ICalendarBase
			class={calendarRecipe({ variant, size })}
			label={label}
			ariaLabelledby={ariaLabelledby}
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
			readonly={readonly}
			disabled={disabled}
			size={size}
			labels={labels}
			v-model:value={value.value}
			v-model:month={month.value}
		>
			{{ previous: slots.previous, next: slots.next }}
		</ICalendarBase>
	);
}
