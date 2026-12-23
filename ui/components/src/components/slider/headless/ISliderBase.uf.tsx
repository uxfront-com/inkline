import {
	defineEmits,
	defineModel,
	defineSlots,
	isDev,
	nextTick,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { COMMIT_EVENT, connectSlider, disconnectSlider, holdSlider, isNamed } from "../slider";
import type { SliderBaseProps } from "../types.ts";
import { gapOf, scaleProblem, settleLast, settleStart, share, wordsFor } from "../value";

// What `commit` reports. The type has to sit in this file, since not every target can read an event's
// type from another.
interface SliderCommit {
	value: number;
	start: number;
	end: number;
}

// A native `<input type="range">` for each thumb, over a track, a fill and thumbs that only draw it.
// Native, since touch screen readers move it, where they often can't move a `role="slider"`. The browser
// does the pressing, the dragging and the keys, and `slider.ts` adds what it leaves out.
//
// `low` and `high` hold what the inputs show, on the scale and with the gap kept. A slider with one value
// has it in `high`. They're copies, since the page's own values may be off the scale, and those only
// change once people move a thumb, which then writes both ends. After each move they go back to what the
// page holds.
//
// The drawing follows `--slider--start` and `--slider--end`, from 0 to 1, so it takes a stylesheet: the
// styled Slider has one. Each attribute the Slider doesn't declare lands on the root.
export default function ISliderBase({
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
	size,
	color,
	ariaLabel,
	ariaLabelledby,
	ariaDescribedby,
	ariaInvalid = false,
}: SliderBaseProps) {
	// The furthest whole numbers a number can hold, so an unbound slider starts at `min`, and a range
	// covers the whole scale. A default has to be a plain value, so they're written out.
	/** The value. Bound or not. */
	const value = defineModel<number>("value", { default: -9_007_199_254_740_991 });
	/** With `range`, the lowest of its two values. */
	const start = defineModel<number>("start", { default: -9_007_199_254_740_991 });
	/** With `range`, the highest of its two values. */
	const end = defineModel<number>("end", { default: 9_007_199_254_740_991 });
	const emit = defineEmits<{
		/** Once at the end of a change, when people let go of a thumb or press a key. Save on this one. */
		commit: [values: SliderCommit];
	}>();
	const slots = defineSlots<{
		/**
		 * Replaces the drawn track, fill and thumbs, for a styled Slider. Keep each one's `data-slot`, and
		 * `aria-hidden="true"` on the track and the thumbs.
		 */
		parts?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let stopListening: AbortController | undefined;

	const low = ref(settleStart(start.value, minGap, { min, max, step }));
	const high = ref(
		settleLast(range, { value: value.value, start: start.value, end: end.value }, minGap, {
			min,
			max,
			step,
		}),
	);

	// Counts what people do, so the watcher below runs even when the page's values end up where they were.
	const moves = ref(0);
	// The page has the last word: whatever it holds once it has taken a change, capped it or left it is what
	// shows. After the DOM has its new scale, since a native input cuts a value down to the scale it has.
	watch(
		() => ({
			moves: moves.value,
			low: settleStart(start.value, minGap, { min, max, step }),
			high: settleLast(range, { value: value.value, start: start.value, end: end.value }, minGap, {
				min,
				max,
				step,
			}),
		}),
		(next) => {
			if (next.low !== low.value) low.value = next.low;
			if (next.high !== high.value) high.value = next.high;
			if (element) holdSlider(element, range ? [next.low, next.high] : [next.high]);
		},
		{ flush: "post" },
	);

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		stopListening = new AbortController();
		el.addEventListener(
			COMMIT_EVENT,
			(event) => {
				emit("commit", (event as CustomEvent<SliderCommit>).detail);
			},
			{ signal: stopListening.signal },
		);
		connectSlider(el, range ? [low.value, high.value] : [high.value], () => nextTick());
		if (isDev) {
			if (!isNamed(el)) {
				console.warn(
					"[ISlider] has no name: give one value a <label>, and a range an ariaLabel or ariaLabelledby.",
					el,
				);
			}
			// Here for the first scale, since a watcher's first run would warn on the server too.
			const problem = scaleProblem({ min, max, step }, range, minGap);
			if (problem) console.warn(`[ISlider] ${problem}`, el);
		}
	});
	watch(
		() => scaleProblem({ min, max, step }, range, minGap),
		(problem) => {
			if (isDev) {
				if (problem) console.warn(`[ISlider] ${problem}`);
			}
		},
	);
	onUnmounted(() => {
		stopListening?.abort();
		if (element) disconnectSlider(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			role={range ? "group" : undefined}
			aria-label={range ? ariaLabel : undefined}
			aria-labelledby={range ? ariaLabelledby : undefined}
			data-range={range ? "" : undefined}
			data-min-gap={range ? String(gapOf(minGap, { min, max, step })) : undefined}
			data-orientation={orientation}
			data-size={size}
			data-color={color}
			data-disabled={disabled ? "" : undefined}
			style={{
				"--slider--start": range ? String(share(low.value, { min, max, step })) : "0",
				"--slider--end": String(share(high.value, { min, max, step })),
			}}
		>
			{range ? (
				<input
					data-slot="control"
					type="range"
					id={id}
					name={name}
					min={min}
					max={max}
					step={step}
					v-model_number={low.value}
					disabled={disabled}
					aria-label={labels.start}
					aria-orientation={orientation}
					aria-valuetext={wordsFor(valueText, "start", low.value)}
					aria-describedby={ariaDescribedby}
					aria-invalid={ariaInvalid ? "true" : undefined}
					onInput={() => {
						// Both are read first, since on some targets `high` follows `start` between the two writes.
						const values = [low.value, high.value] as const;
						start.value = values[0];
						end.value = values[1];
						moves.value += 1;
					}}
				/>
			) : null}
			<input
				data-slot="control"
				type="range"
				id={range ? undefined : id}
				name={name}
				min={min}
				max={max}
				step={step}
				v-model_number={high.value}
				disabled={disabled}
				aria-label={range ? labels.end : ariaLabel}
				aria-labelledby={range ? undefined : ariaLabelledby}
				aria-orientation={orientation}
				aria-valuetext={wordsFor(valueText, "end", high.value)}
				aria-describedby={ariaDescribedby}
				aria-invalid={ariaInvalid ? "true" : undefined}
				onInput={() => {
					if (range) {
						// Both are read first, since on some targets `high` follows `start` between the two writes.
						const values = [low.value, high.value] as const;
						start.value = values[0];
						end.value = values[1];
					} else {
						value.value = high.value;
					}
					moves.value += 1;
				}}
			/>
			{slots.parts?.() ?? (
				<>
					<span data-slot="track" aria-hidden="true">
						<span data-slot="fill" />
					</span>
					{range ? <span data-slot="thumb" aria-hidden="true" /> : null}
					<span data-slot="thumb" aria-hidden="true" />
				</>
			)}
			{marks.length > 0 ? (
				<span data-slot="marks" aria-hidden="true">
					{marks.map((mark) => (
						<span
							key={mark.value}
							data-slot="mark"
							style={{ "--slider--mark": String(share(mark.value, { min, max, step })) }}
						>
							{mark.label}
						</span>
					))}
				</span>
			) : null}
		</div>
	);
}
