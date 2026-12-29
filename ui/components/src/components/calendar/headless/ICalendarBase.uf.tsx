import {
	computed,
	defineModel,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { firstDayOf, localToday, nextMonth, previousMonth, weekdayNames } from "../dates";
import {
	changedSelect,
	connectCalendar,
	dateAt,
	disableOptions,
	disconnectCalendar,
	focusDate,
	hasFocus,
	keyedDate,
	pressedSlot,
	say,
} from "../layer";
import { tellPressed } from "../pressed";
import {
	calendarProblems,
	chosenRange,
	dayOn,
	daysShown,
	endShown,
	firstShown,
	messageFor,
	monthForValue,
	monthInYear,
	monthOptions,
	monthsShown,
	monthToReach,
	noNext,
	noPrevious,
	pressDay,
	tabStop,
	titlesFrom,
	todayFrom,
	valueKey,
	withinLimits,
	wordsFor,
	yearOptions,
	yearShown,
} from "../state";
import type { CalendarState } from "../state.ts";
import type { CalendarBaseProps, DateRange } from "../types.ts";

// One or two months of days, each a native table with `role="grid"` and a button in each cell.
// `state.ts` works out everything they show, from the props alone, and `layer.ts` does what the
// Calendar does in the page.
//
// The month shown is a state of its own. The value is read for it once, at the start, and after that
// only a value set out of sight turns the months. Read on each change, a pick in the second of two
// months would turn both and move the day from under the pointer.
//
// The listeners are on the root, added once it's mounted, since a handler that reads a list's item
// doesn't compile. On Astro, which runs no client code, it shows its month and nothing can be picked.
export default function ICalendarBase({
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
	size = "md",
	labels,
}: CalendarBaseProps) {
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
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let controller: AbortController | undefined;
	/** The day a key goes to in a month that isn't in the page yet. */
	let moving = "";

	const words = computed(() => wordsFor(labels));
	// The server can't know the date where the person is, so it marks no day, and the browser marks its
	// own once the script runs.
	const browserToday = ref("");
	const now = computed(() => todayFrom(today, browserToday.value));
	const weekStart = computed(() => firstDay ?? firstDayOf(locale));
	const began = ref(chosenRange(value.value, range)?.start ?? "");
	const half = ref("");
	const reached = ref("");
	const focused = ref("");

	const first = computed(() => firstShown(month.value, began.value, now.value, min, max, locale));
	const end = computed(() => endShown(first.value, months, locale));
	const state = computed<CalendarState>(() => ({
		value: value.value,
		range,
		half: half.value,
		reached: reached.value,
		focused: focused.value,
		first: first.value,
		end: end.value,
		min,
		max,
		unavailable,
		acrossUnavailable,
		today: now.value,
		locale,
		readonly,
		disabled,
		words: words.value,
	}));
	const shown = computed(() => monthsShown(first.value, months, locale, weekStart.value));
	const weekdays = computed(() => weekdayNames(weekStart.value, locale));
	const days = computed(() => daysShown(state.value));
	const stop = computed(() => tabStop(state.value));
	const message = computed(() => messageFor(state.value));
	const atStart = computed(() => noPrevious(state.value));
	const atEnd = computed(() => noNext(state.value));
	const key = computed(() => valueKey(value.value, range));

	// Each select binds its own copy, which follows the first month shown.
	const pickedMonth = ref(first.value);
	const pickedYear = ref(yearShown(first.value, locale));
	const monthList = computed(() => monthOptions(caption, first.value, min, max, locale));
	const yearList = computed(() => yearOptions(caption, first.value, min, max, locale));

	/** Turns to a month from a button or a select. Focus stays there, so people hear the new month. */
	function turn(to: string) {
		moving = "";
		month.value = to;
		if (element) say(element, titlesFrom(to, months, locale));
	}

	function press(date: string) {
		if (!element) return;
		// Safari doesn't focus a button on a press.
		focusDate(element, date);
		const result = pressDay(date, state.value);
		half.value = result.half;
		reached.value = date;
		if (result.value !== undefined) value.value = result.value;
		say(element, result.say);
		tellPressed(element, date, result.half);
	}

	function move(asked: string) {
		if (!element) return;
		const to = withinLimits(asked, min, max);
		if (to >= first.value && to < end.value) {
			focusDate(element, to);
			return;
		}
		// People can still read the days shown, and nothing turns.
		if (state.value.disabled) return;
		moving = to;
		month.value = monthToReach(to, first.value, months, locale);
	}

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		controller = new AbortController();
		const { signal } = controller;
		connectCalendar(el);
		disableOptions(el);
		browserToday.value = localToday();
		el.addEventListener(
			"click",
			(event) => {
				const slot = pressedSlot(event.target);
				if (slot === "day") press(dateAt(event.target));
				if (slot === "previous" && !atStart.value) turn(previousMonth(first.value, locale));
				if (slot === "next" && !atEnd.value) turn(nextMonth(first.value, locale));
			},
			{ signal },
		);
		el.addEventListener(
			"change",
			(event) => {
				const { slot, value: picked } = changedSelect(event.target);
				if (slot === "month-select") turn(picked);
				if (slot === "year-select") turn(monthInYear(picked, state.value));
			},
			{ signal },
		);
		el.addEventListener(
			"keydown",
			(event) => {
				const asked = keyedDate(el, event, locale, weekStart.value);
				if (asked) move(asked);
			},
			{ signal },
		);
		el.addEventListener(
			"pointerover",
			(event) => {
				const date = dateAt(event.target);
				if (date && half.value) reached.value = date;
			},
			{ signal },
		);
		el.addEventListener(
			"focusin",
			(event) => {
				const date = dateAt(event.target);
				if (!date) return;
				focused.value = date;
				reached.value = date;
			},
			{ signal },
		);
		el.addEventListener(
			"focusout",
			() => {
				// Later, since a day that leaves with its month while it has focus says so in the middle of a
				// render, where Svelte allows no writes.
				queueMicrotask(() => {
					if (!hasFocus(el)) focused.value = "";
				});
			},
			{ signal },
		);
		if (isDev) {
			const named = !!(label || ariaLabelledby);
			for (const problem of calendarProblems(state.value, month.value, today, named)) {
				console.warn(`[ICalendar] ${problem}`, el);
			}
		}
	});

	// A new value drops a half-picked day, so a preset pressed halfway through wins. It turns the months
	// only when neither of its ends is in sight, which a pick's always is.
	watch(
		() => key.value,
		() => {
			half.value = "";
			const to = monthForValue(state.value);
			if (to) month.value = to;
		},
	);
	watch(
		() => range,
		() => {
			half.value = "";
		},
	);
	watch(
		() => first.value,
		(next) => {
			pickedMonth.value = next;
			pickedYear.value = yearShown(next, locale);
		},
	);
	// Once the new month is in the page, focus goes to the day a key asked for.
	watch(
		() => first.value,
		() => {
			if (!element || !moving) return;
			focusDate(element, moving);
			moving = "";
		},
		{ flush: "post" },
	);
	watch(
		() => monthList.value,
		() => {
			if (element) disableOptions(element);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		controller?.abort();
		if (element) disconnectCalendar(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			role="group"
			lang={locale}
			aria-label={label}
			aria-labelledby={ariaLabelledby}
			aria-disabled={disabled ? "true" : undefined}
			data-size={size}
			data-range={range ? "" : undefined}
			data-picking={half.value ? "" : undefined}
		>
			<div data-slot="header">
				{/* `aria-disabled` and not `disabled`, so the button keeps focus once people reach a limit. */}
				<button
					type="button"
					data-slot="previous"
					aria-label={words.value.previous}
					aria-disabled={atStart.value ? "true" : undefined}
				>
					{slots.previous?.() ?? (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="m15 18-6-6 6-6" />
						</svg>
					)}
				</button>
				{/* There from the start, with no options until there's a month to show, so nothing moves. */}
				{caption === "select" ? (
					<select
						data-slot="month-select"
						aria-label={words.value.month}
						disabled={disabled}
						v-model={pickedMonth.value}
					>
						{monthList.value.map((option) => (
							<option
								key={option.value}
								value={option.value}
								data-disabled={option.disabled ? "" : undefined}
							>
								{option.label}
							</option>
						))}
					</select>
				) : null}
				{caption === "select" ? (
					<select
						data-slot="year-select"
						aria-label={words.value.year}
						disabled={disabled}
						v-model={pickedYear.value}
					>
						{yearList.value.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				) : null}
				<button
					type="button"
					data-slot="next"
					aria-label={words.value.next}
					aria-disabled={atEnd.value ? "true" : undefined}
				>
					{slots.next?.() ?? (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="m9 18 6-6-6-6" />
						</svg>
					)}
				</button>
			</div>
			<div data-slot="months">
				{shown.value.map((item) => (
					<div key={item.key} data-slot="month">
						{/* The grid has the same name, so screen readers would say this twice. */}
						{item.start ? (
							<div data-slot="title" aria-hidden="true">
								{item.title}
							</div>
						) : null}
						{item.start ? (
							<table
								data-slot="grid"
								role="grid"
								aria-label={item.title}
								aria-multiselectable={range ? "true" : undefined}
								aria-readonly={readonly ? "true" : undefined}
							>
								{/* Every day's name has its weekday, and a screen reader on a phone would read "T, T". */}
								<thead aria-hidden="true">
									<tr>
										{weekdays.value.map((name, index) => (
											<th key={`weekday-${index}`} scope="col" data-slot="weekday">
												{name}
											</th>
										))}
									</tr>
								</thead>
								<tbody>
									{item.weeks.map((week) => (
										<tr key={week.key}>
											{week.cells.map((cell) => (
												<td
													key={cell.key}
													data-slot="cell"
													aria-selected={
														cell.date
															? dayOn(days.value, cell.date).place
																? "true"
																: "false"
															: undefined
													}
													aria-current={dayOn(days.value, cell.date).today ? "date" : undefined}
													data-range={range ? dayOn(days.value, cell.date).place : undefined}
												>
													{cell.date ? (
														<button
															type="button"
															data-slot="day"
															data-date={cell.date}
															data-booked={dayOn(days.value, cell.date).booked ? "" : undefined}
															aria-label={dayOn(days.value, cell.date).name}
															aria-disabled={
																dayOn(days.value, cell.date).reason === undefined
																	? undefined
																	: "true"
															}
															tabindex={cell.date === stop.value ? 0 : -1}
														>
															{cell.number}
														</button>
													) : null}
												</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
						) : null}
					</div>
				))}
			</div>
			{/* The day's name and the announcement say the same, so it's only for people who see it. */}
			<div data-slot="message" aria-hidden="true">
				{message.value}
			</div>
		</div>
	);
}
