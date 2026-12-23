import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange, UnavailableDates } from "../types.ts";

import "./CalendarAnatomy.css";

const unavailable: Array<UnavailableDates> = [
	{ start: "2026-12-20", end: "2026-12-26", reason: "Closed for the holidays" },
];

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`.
//
// Nothing in an `inert` stage can take focus, so the focus ring is drawn as `useCalendarRecipe.ts` draws
// it on `:focus-visible`: 2px solid `@color.focus`, 2px outside the day. The message is about the day with
// focus, so it's drawn too, on the line the Calendar keeps for it. A dashed outline shows the grid's edge.
//
// Down the side, the markers are measured from the `lg` size: 0.9375rem to the header, 2.5rem for it,
// 1.75rem for the weekday names and 2.625rem a week. Across, a day is a seventh of the width.
/**
 * The parts of a large Calendar, with a day picked and focus on one that can't be.
 *
 * 1. **Previous button** — Turns to the month before. At `min` it has `aria-disabled` and keeps focus. The `header` holds it and the next button.
 * 2. **Title** — The month and the year, in the order `locale` uses. With `caption="select"`, two native selects take its place.
 * 3. **Next button** — Turns to the month after, and stops at `max`.
 * 4. **Weekdays** — The days of the week, from the locale's first one. They're hidden from assistive technologies, since every day's name has its weekday.
 * 5. **Grid** — A native table with `role="grid"`, named by its month and year. Each week is a row, and each day's `cell` says whether it's picked and whether it's today.
 * 6. **Day** — A button with the day's number, named by its full date and its state. One day at a time is in the tab order, and the arrow keys reach the rest.
 * 7. **Today** — A bar under the number, which still shows once the day is picked.
 * 8. **Picked day** — Filled, or drawn as `variant` says. A range fills both its ends, and joins them with two lines.
 * 9. **Focus ring** — Outside the day, so it shows on a filled one too. The buttons and the selects have the same one.
 * 10. **Message** — Why the day with focus can't be picked, or that a range wants an end date. It keeps its line while it's empty, so nothing moves.
 * 11. **Root** — Holds every part, and takes your class and attributes. It's a group, named for what its date is.
 *
 * @category Components/Forms/Calendar
 */
export default function CalendarAnatomy() {
	const date = ref<string | DateRange>("2026-12-19");

	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[23.875rem] _max-width:[100%] _padding-top:[2.25rem] _padding-bottom:[0.25rem] _padding-x:[2.25rem] _font-size:md"
		>
			<div class="_position:relative">
				<ICalendar
					label="Delivery date"
					size="lg"
					class="calendar-anatomy"
					today="2026-12-12"
					unavailable={unavailable}
					v-model:value={date.value}
				/>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[3.4375rem] _height:[17.5rem] _inset-inline-start:[0.9375rem] _inset-inline-end:[0.9375rem] _outline-width:[1px] _outline-style:dashed _outline-color:text"
				/>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[13.0625rem] _height:[2.5rem] _inset-inline-start:[0.9375rem] _width:[calc(14.2857%_-_0.2679rem)] _border-radius:md _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
				/>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[21.4375rem] _inset-inline-start:[0.9375rem] _color:text-weak _font-size:sm _line-height:[1.3125rem]"
				>
					Closed for the holidays
				</span>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[2.1875rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0] _height:[1.875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0] _height:[2.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[-2rem] _inset-inline-end:[2.1875rem] _margin-inline-end:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[1.875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[4.3125rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[3.0625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[6.4375rem] _margin-top:[-0.625rem] _inset-inline-end:[-1.875rem] _width:[2.8125rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[9.0625rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[3.3125rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[9.0625rem] _margin-top:[-0.625rem] _inset-inline-end:[-1.875rem] _width:[3.25rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="8"
					class="_position:absolute _top:[11.6875rem] _margin-top:[-0.625rem] _inset-inline-end:[-1.875rem] _width:[2.8125rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						8
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="9"
					class="_position:absolute _top:[14.3125rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[2.5625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						9
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="10"
					class="_position:absolute _top:[22.09375rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[2.6875rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						10
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="11"
					class="_position:absolute _top:[19.5rem] _margin-top:[-0.625rem] _inset-inline-end:[-1.875rem] _width:[1.875rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						11
					</span>
				</span>
			</div>
		</div>
	);
}
