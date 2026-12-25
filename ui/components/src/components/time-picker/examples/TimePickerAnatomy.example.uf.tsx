import { nextTick, onMounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITimePicker from "../styled/ITimePicker.uf.tsx";

import "./TimePickerAnatomy.css";

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`.
//
// The open list is in the top layer, over the message and the markers. So `TimePickerAnatomy.css`
// stands the message under it, and each dot and line stays outside it. Its rows grow with the text, so
// their markers are placed in `em` past the first row, and that file has the taller rows of a touch
// screen. A bracket value can't hold a `+`, and subtracting a negative length adds it.
/**
 * The parts of a large Time Picker, with its list.
 *
 * 1. **Control** — A text input. Before the script runs, it's the browser's own time field.
 * 2. **Arrow** — The button that shows the times, with an `icon` slot. It isn't a stop for `Tab`, since the arrow keys do the same from the input.
 * 3. **Panel** — The list of suggested times, as wide as the field. It's a popover, in the top layer while it's open.
 * 4. **Option** — One time in the list. Its text is the `option-label` part.
 * 5. **Check** — The mark beside the time that's in the field.
 * 6. **Reason** — Why a time is taken, in words.
 * 7. **Message** — One line under the field, which the open list covers. It shows an example, then the time in words, or what's wrong.
 *
 * @requires interactivity
 * @category Components/Forms/Time Picker
 */
export default function TimePickerAnatomy() {
	const time = ref("10:00");

	// The list opens for real once the Time Picker listens, with nothing highlighted. Nothing in an `inert`
	// stage takes focus, so nothing closes it either.
	onMounted(async () => {
		await nextTick();
		const control = document.getElementById("anatomy");
		control?.dispatchEvent(
			new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true }),
		);
	});

	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[24.5rem] _max-width:[100%] _padding-y:[0.25rem] _padding-x:[2.25rem] _font-size:md"
		>
			<div class="_position:relative">
				<ITimePicker
					id="anatomy"
					ariaLabel="Meeting time"
					class="time-picker-anatomy"
					size="lg"
					min="09:30"
					max="11:00"
					unavailable={[{ start: "10:30", reason: "Fully booked" }]}
					v-model:value={time.value}
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[1.25rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[2.5rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[1.25rem] _margin-top:[-0.625rem] _inset-inline-end:[-1.875rem] _width:[2.625rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[4rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[1.875rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[calc(4.1625rem_-_-1.9em)] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[1.875rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[calc(4.1625rem_-_-1.9em)] _margin-top:[-0.625rem] _inset-inline-end:[-1.875rem] _width:[1.875rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[calc(4.9125rem_-_-3.15em)] _margin-top:[-0.625rem] _inset-inline-end:[-1.875rem] _width:[1.875rem] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[13.17rem] _margin-top:[-0.625rem] _inset-inline-start:[-1.875rem] _width:[1.75rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
