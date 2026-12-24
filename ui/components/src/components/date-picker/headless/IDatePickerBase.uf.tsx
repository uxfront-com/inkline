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

import { localToday } from "../../calendar/dates";
import ICalendarBase from "../../calendar/headless/ICalendarBase.uf.tsx";
import { todayFrom } from "../../calendar/state";
import type { DateRange } from "../../calendar/types.ts";
import IPopoverBase from "../../popover/headless/IPopoverBase.uf.tsx";
import { earlyDates } from "../early";
import {
	CHANGED,
	CLOSED,
	connectDatePicker,
	controlAt,
	disconnectDatePicker,
	hasLabel,
	isOpen,
	RESET,
	tellChanged,
	textAt,
	toText,
	writeForm,
	writeTexts,
} from "../layer";
import { fieldText } from "../parse";
import {
	calendarSize,
	copyOf,
	datePickerProblems,
	endsOf,
	entryFor,
	fieldView,
	isTyping,
	joinIds,
	keyOf,
	labelsFor,
	left,
	roundsOf,
	translated,
	typed,
	wholeOf,
} from "../state";
import type { FieldEntry, FieldRules } from "../state.ts";
import type { DatePickerBaseProps } from "../types.ts";

// A text input for each date, a button that opens a Calendar in a Popover, and a line that says what
// the field holds or what's wrong with it. `parse.ts` reads the text, `state.ts` works out everything
// the field shows and sends, and `layer.ts` does what it does in the page.
//
// The server can't know the browser's language or read what people type, so it sends the browser's own
// `<input type="date">`, with no button and an empty line. The script turns it into a text input as it
// starts, and keeps a date people entered before that. On Astro, which runs no client code, the native
// field is what people get, and its form sends the same `YYYY-MM-DD`.
//
// The listeners are on the root, added once it's mounted. Each edit puts its errors and its dates in
// the page at once, since `Enter` submits in the same task as the `change` it causes, before any
// framework draws.
export default function IDatePickerBase({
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
	size = "md",
	ariaLabel,
	ariaLabelledby,
	ariaDescribedby,
	ariaInvalid = false,
	labels,
	classes,
}: DatePickerBaseProps) {
	/** The date as `YYYY-MM-DD`, or a `DateRange` with `range`. It's `""` for none, and while the text isn't a date people may pick. */
	const value = defineModel<string | DateRange>("value", { default: "" });
	/** The date in the popup's Calendar: `value`, or `""` while a range isn't whole. A `popup` of your own binds it to its Calendar's `value`. */
	const picked = defineModel<string | DateRange>("picked", { default: "" });
	/** The month the popup's Calendar shows. A `popup` of your own binds it to its Calendar. */
	const month = defineModel<string>("month", { default: "" });
	const slots = defineSlots<{
		/** The icon in the button that opens the calendar. */
		icon?(): Element;
		/** Replaces the popup: a Popover with the id `<id>-popup` and a Calendar, keyed by `round`. */
		popup?(props: { round: number }): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let controller: AbortController | undefined;
	/** The value the page and the field last agreed on. One that comes back from the page isn't news. */
	let settled = keyOf(endsOf(value.value, range));
	/** The last date put in the Calendar. Another one there is a pick. */
	let shown = "/";
	/** The language the texts are in. */
	let written = locale;
	const firstValue = copyOf(value.value);
	// Read here, since some frameworks write the first value over it before they mount.
	const early = earlyDates(id);

	const scripted = ref(false);
	const browserToday = ref("");
	const startText = ref(endsOf(value.value, range).start);
	const endText = ref(endsOf(value.value, range).end);
	const startTyping = ref(false);
	const endTyping = ref(false);
	const checked = ref(false);
	const round = ref(0);

	const words = computed(() => labelsFor(labels));
	const now = computed(() => todayFrom(today, browserToday.value));
	const rules = computed<FieldRules>(() => ({
		range,
		min,
		max,
		unavailable,
		acrossUnavailable,
		today: now.value,
		locale,
		disabled,
		readonly,
		scripted: scripted.value,
		words: words.value,
	}));
	const entry = computed<FieldEntry>(() => ({
		value: value.value,
		startText: startText.value,
		endText: endText.value,
		startTyping: startTyping.value,
		endTyping: endTyping.value,
		checked: checked.value,
	}));
	const view = computed(() => fieldView(entry.value, rules.value));
	const key = computed(() => keyOf(endsOf(value.value, range)));
	const describedBy = computed(() => joinIds(ariaDescribedby, `${id}-message`));

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		controller = new AbortController();
		const { signal } = controller;

		// These are in here, and not in the component, since Qwik makes a component's function async for a
		// listener, and the next key or the submit would come before it.
		const current = (): FieldEntry => ({
			value: value.value,
			startText: startText.value,
			endText: endText.value,
			startTyping: startTyping.value,
			endTyping: endTyping.value,
			checked: checked.value,
		});
		/** The texts before the next key, since a framework can write the new one first. */
		const seen = { startText: "", endText: "" };
		/** Puts what's in the field in the page, for the form, then in the state. */
		const take = (next: FieldEntry) => {
			const { stops, sent } = fieldView(next, rules.value);
			writeForm(el, stops, [sent.start, sent.end]);
			seen.startText = next.startText;
			seen.endText = next.endText;
			startText.value = next.startText;
			endText.value = next.endText;
			startTyping.value = next.startTyping;
			endTyping.value = next.endTyping;
			checked.value = next.checked;
		};
		/** Shows a value the page or the Calendar set, with its errors at once. */
		const show = (next: string | DateRange) => {
			settled = keyOf(endsOf(next, range));
			written = locale;
			take(entryFor(next, range, locale));
		};
		/** Takes what the field says. It returns the new value, or nothing when it's the same one. */
		const settle = (next: FieldEntry): string | DateRange | undefined => {
			const read = fieldView(next, rules.value);
			take({ ...next, startText: read.startText, endText: read.endText });
			const ends = keyOf(endsOf(read.value, range));
			if (ends === keyOf(endsOf(next.value, range))) return undefined;
			settled = ends;
			return read.value;
		};

		browserToday.value = localToday();
		// The watchers below only hear of a change, and the Calendar comes with the script.
		const whole = wholeOf(firstValue, range);
		shown = keyOf(endsOf(whole, range));
		picked.value = whole;
		month.value = fieldView(entryFor(firstValue, range, locale), rules.value).month;
		scripted.value = true;
		toText(el);
		const given = early;
		if (given && keyOf(given) !== keyOf(endsOf(firstValue, range))) {
			// It's the date people meant, and it goes by the same rules.
			const next = settle({
				...entryFor(firstValue, range, locale),
				startText: fieldText(given.start, locale),
				endText: fieldText(given.end, locale),
			});
			if (next !== undefined) value.value = next;
		} else {
			show(firstValue);
		}
		connectDatePicker(el, signal);
		el.addEventListener(
			"input",
			(event) => {
				const index = controlAt(el, event.target);
				if (index < 0) return;
				take(typed({ ...current(), ...seen }, rules.value, index, textAt(el, index)));
			},
			{ signal },
		);
		// People left an end, or pressed `Enter` in it.
		el.addEventListener(
			"change",
			(event) => {
				const index = controlAt(el, event.target);
				if (index < 0) return;
				const next = settle(left(current(), index));
				if (next !== undefined) value.value = next;
			},
			{ signal },
		);
		// The browser fires no `change` when people type the same text again, and it's still theirs to check.
		el.addEventListener(
			"focusout",
			(event) => {
				const index = controlAt(el, event.target);
				if (!isTyping(current(), index)) return;
				const next = settle(left(current(), index));
				if (next !== undefined) value.value = next;
			},
			{ signal },
		);
		// A form was checked, so what stopped it shows, half a range too.
		el.addEventListener(
			"invalid",
			(event) => {
				if (controlAt(el, event.target) < 0) return;
				const { half } = fieldView(current(), rules.value);
				startTyping.value = false;
				endTyping.value = false;
				checked.value = half;
			},
			// It doesn't bubble.
			{ signal, capture: true },
		);
		el.addEventListener(
			CLOSED,
			() => {
				const to = fieldView(current(), rules.value).month;
				round.value += 1;
				month.value = to;
				// The page can have turned a pick down.
				const whole = wholeOf(value.value, range);
				shown = keyOf(endsOf(whole, range));
				picked.value = whole;
			},
			{ signal },
		);
		el.addEventListener(
			RESET,
			() => {
				const first = copyOf(firstValue);
				const { startText: from, endText: to } = entryFor(first, range, locale);
				const held = keyOf(endsOf(value.value, range));
				const isNew = held !== keyOf(endsOf(first, range)) || held !== settled;
				show(first);
				writeTexts(el, [from, to]);
				if (isNew) value.value = first;
			},
			{ signal },
		);
		el.addEventListener(
			CHANGED,
			() => {
				if (keyOf(endsOf(value.value, range)) !== settled) show(value.value);
				if (written === locale) return;
				const before = written;
				written = locale;
				take(translated(current(), before, rules.value));
			},
			{ signal },
		);
		if (isDev) {
			const named = !!(ariaLabel || ariaLabelledby) || (!range && hasLabel(el));
			for (const problem of datePickerProblems(value.value, { min, max, today, range }, named)) {
				console.warn(`[IDatePicker] ${problem}`, el);
			}
		}
	});

	// The page or the Calendar set a value, or the page changed the language.
	watch(
		() => [key.value, locale],
		() => {
			if (element) tellChanged(element);
		},
	);
	// The Calendar has a value of its own, since it can't show half a range.
	watch(
		() => key.value,
		() => {
			const whole = wholeOf(value.value, range);
			shown = keyOf(endsOf(whole, range));
			picked.value = whole;
		},
	);
	watch(
		() => keyOf(endsOf(picked.value, range)),
		(next) => {
			if (next === shown) return;
			shown = next;
			value.value = copyOf(picked.value);
		},
	);
	// A pick never turns the months, since the day under the pointer would go with them.
	watch(
		() => view.value.month,
		(next) => {
			if (!element || !isOpen(element)) month.value = next;
		},
	);
	// A limit or a language can change the errors with no edit.
	watch(
		() => view.value,
		(next) => {
			if (element) writeForm(element, next.stops, [next.sent.start, next.sent.end]);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		controller?.abort();
		if (element) disconnectDatePicker(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			role={range ? "group" : undefined}
			aria-label={range ? ariaLabel : undefined}
			aria-labelledby={range ? ariaLabelledby : undefined}
			data-size={size}
			data-range={range ? "" : undefined}
		>
			<div data-slot="field" class={classes?.field}>
				{range ? (
					<label data-slot="name" for={id}>
						{words.value.start}
					</label>
				) : null}
				{/* `type` comes before the text, since a date field drops any text that isn't an ISO date. */}
				<input
					class="input-date-field"
					data-slot="control"
					id={id}
					type={scripted.value ? "text" : "date"}
					name={scripted.value ? undefined : name}
					form={form}
					min={scripted.value ? undefined : min}
					max={scripted.value ? undefined : max}
					autocomplete="off"
					v-model={startText.value}
					required={required}
					disabled={disabled}
					readonly={readonly}
					aria-label={range ? undefined : ariaLabel}
					aria-labelledby={range ? undefined : ariaLabelledby}
					aria-describedby={describedBy.value}
					aria-invalid={ariaInvalid || view.value.startError ? "true" : undefined}
				/>
				{range ? (
					<span class="input-date-separator" data-slot="separator" aria-hidden="true">
						–
					</span>
				) : null}
				{range ? (
					<label data-slot="name" for={`${id}-end`}>
						{words.value.end}
					</label>
				) : null}
				{range ? (
					<input
						class="input-date-field"
						data-slot="control"
						id={`${id}-end`}
						type={scripted.value ? "text" : "date"}
						name={scripted.value ? undefined : name}
						form={form}
						min={scripted.value ? undefined : min}
						max={scripted.value ? undefined : max}
						autocomplete="off"
						v-model={endText.value}
						required={required}
						disabled={disabled}
						readonly={readonly}
						aria-describedby={describedBy.value}
						aria-invalid={ariaInvalid || view.value.endError ? "true" : undefined}
					/>
				) : null}
				{scripted.value && !readonly ? (
					<button
						type="button"
						data-slot="toggle"
						popovertarget={`${id}-popup`}
						aria-haspopup="dialog"
						aria-expanded="false"
						aria-label={view.value.buttonName}
						disabled={disabled}
					>
						{slots.icon?.() ?? (
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
							</svg>
						)}
					</button>
				) : null}
				{scripted.value && !readonly
					? (slots.popup?.({ round: round.value }) ?? (
							<IPopoverBase
								id={`${id}-popup`}
								title={words.value.open}
								closeLabel={words.value.close}
							>
								{roundsOf(round.value).map((turn) => (
									<ICalendarBase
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
							</IPopoverBase>
						))
					: null}
				{/* What the form sends. A disabled field sends nothing, as a native one does. */}
				{scripted.value && name && !disabled ? (
					<input
						type="hidden"
						data-slot="value"
						name={name}
						form={form}
						value={view.value.sent.start}
					/>
				) : null}
				{scripted.value && name && !disabled && range ? (
					<input
						type="hidden"
						data-slot="value"
						name={name}
						form={form}
						value={view.value.sent.end}
					/>
				) : null}
			</div>
			{/* It isn't a live region. People hear it with the field it describes, and it never talks over the next one. */}
			<p
				data-slot="message"
				id={`${id}-message`}
				lang={locale}
				data-error={view.value.startError || view.value.endError ? "" : undefined}
			>
				{view.value.message}
			</p>
		</div>
	);
}
