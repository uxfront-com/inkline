import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import type { DateRange } from "../../calendar/types.ts";
import IDatePicker from "../styled/IDatePicker.uf.tsx";

import "./DatePickerAnatomy.css";

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`.
//
// The markers are measured from the `lg` size: 2.0176rem for the labels, 2.5rem for the inputs, then the
// message. The dash is half a button before the middle. On a narrow screen the ends stack and the dash
// goes, so `DatePickerAnatomy.css` drops its marker and moves the message's.
/**
 * The parts of a large Date Picker for a range.
 *
 * 1. **Name** — The visible label of each end of a range. One date has no `name` part, since your own label or the Field's names it.
 * 2. **Control** — A text input for one date. A range has two. Before the script runs, it's the browser's own date field.
 * 3. **Separator** — A dash between the two ends. It's hidden from assistive technologies, since each input has its own name.
 * 4. **Toggle** — The button that opens the calendar, with an `icon` slot. Its name says the picked date.
 * 5. **Message** — One line under the field. It shows an example, then the date in words, or what's wrong.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerAnatomy() {
	const stay = ref<string | DateRange>({ start: "2026-12-28", end: "2027-01-03" });

	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[30rem] _max-width:[100%] _padding-top:[2.25rem] _padding-bottom:[0.25rem] _padding-x:[2.25rem] _font-size:md"
		>
			<div class="date-picker-anatomy-stage _position:relative">
				<IDatePicker
					id="anatomy"
					ariaLabel="Your stay"
					class="date-picker-anatomy"
					size="lg"
					range={true}
					today="2026-12-21"
					v-model:value={stay.value}
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[1.6rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[3.2676rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[2.5rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[-2rem] _inset-inline-start:[calc(50%_-_1.1875rem)] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[3.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[3.2676rem] _margin-top:[-0.625rem] _inset-inline-end:[-1.875rem] _width:[2.4rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[5.5625rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[1.75rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
