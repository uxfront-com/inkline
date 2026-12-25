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

import { earlyTime } from "../early";
import {
	CHANGED,
	connectTimePicker,
	disconnectTimePicker,
	hasLabel,
	HIGHLIGHT,
	OPENED,
	PICK,
	RESET,
	tellChanged,
	tellLocked,
	WHOLE,
	writeForm,
} from "../layer";
import { fieldText } from "../parse";
import {
	activeId,
	countText,
	entryFor,
	fieldView,
	joinIds,
	labelsFor,
	optionId,
	realTime,
	startOf,
	timePickerProblems,
	timesFor,
	translated,
	typed,
} from "../state";
import type { Entry, Rules } from "../state.ts";
import type { TimePickerBaseProps } from "../types.ts";

/**
 * The headless Time Picker: a text input for a time with a list to pick it from, and no styling. It
 * reads what people type as they'd write it in their language, says it back in words on the line
 * under the field, and says what's wrong with one they can't pick. Before the script runs, and always
 * on Astro, it's the browser's own `<input type="time">`.
 *
 * `value` binds the time as `HH:mm`, and a form sends the same text under `name`. It's `""` while the
 * text isn't a time people may pick. Every attribute it doesn't declare lands on the root, which
 * mirrors `size` as `data-size`.
 */
export default function ITimePickerBase({
	id,
	name,
	form,
	min,
	max,
	unavailable,
	interval = 30,
	openAt = "09:00",
	locale = "en-US",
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
}: TimePickerBaseProps) {
	/** The time as `HH:mm`, or `""` for none, and while the text isn't a time people may pick. */
	const value = defineModel<string>("value", { default: "" });
	const slots = defineSlots<{
		/** The icon in the button that shows the times. */
		icon?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	let element: HTMLElement | undefined;
	let controller: AbortController | undefined;
	/** The value the page and the field last agreed on. A change that comes back from the page isn't news. */
	let settled = value.value;
	/** The page's value as it was the last time anything changed. */
	let given = value.value;
	/** The language the text is in. */
	let written = locale;
	const firstValue = value.value;
	const early = earlyTime(id);

	const scripted = ref(false);
	// A native time field drops any text that isn't `HH:mm`.
	const text = ref(realTime(value.value) ?? "");
	const typing = ref(false);
	/** People asked for the list while no time in it fits their text, so they get all of it. */
	const whole = ref(false);
	const active = ref("");
	const state = ref<"open" | "closed">("closed");

	const words = computed(() => labelsFor(labels));
	const rules = computed<Rules>(() => ({
		min,
		max,
		unavailable,
		interval,
		locale,
		disabled,
		readonly,
		scripted: scripted.value,
		words: words.value,
	}));
	const entry = computed<Entry>(() => ({
		value: value.value,
		text: text.value,
		typing: typing.value,
	}));
	const view = computed(() => fieldView(entry.value, rules.value));
	const times = computed(() => timesFor(entry.value, rules.value, whole.value));
	// A time that's refused counts, so a taken one opens the list beside the ones that are free.
	const start = computed(() => startOf(times.value, view.value.sent || view.value.time || openAt));
	const describedBy = computed(() => joinIds(ariaDescribedby, `${id}-message`));
	const hasList = computed(() => scripted.value && !readonly);

	onMounted(() => {
		const el = root.value;
		const control = el?.querySelector<HTMLInputElement>('input[data-slot="control"]');
		if (!el || !control) return;
		element = el;
		controller = new AbortController();
		const { signal } = controller;

		// These are in here, and not in the component, since Qwik makes a component's function async for a
		// listener, and the next key or the submit would come before it.
		const current = (): Entry => ({ value: value.value, text: text.value, typing: typing.value });
		/** The text before the next key, since a framework can write the new one first. */
		let seen = "";
		/** Puts what's in the field in the page, for the form, then in the state. */
		const take = (next: Entry) => {
			const { stop, sent } = fieldView(next, rules.value);
			writeForm(el, stop, sent);
			seen = next.text;
			text.value = next.text;
			typing.value = next.typing;
		};
		/** Shows a value the page set, with its error at once. */
		const show = (next: string) => {
			settled = next;
			written = locale;
			take(entryFor(next, locale));
		};
		/** Takes what the field says, and tells the page when that's another value. */
		const settle = (next: Entry) => {
			const read = fieldView({ ...next, typing: false }, rules.value);
			take({ ...next, text: read.text, typing: false });
			settled = read.sent;
			written = locale;
			if (read.sent !== next.value) value.value = read.sent;
		};

		// The type changes before any text goes in, for the same reason as above.
		control.type = "text";
		scripted.value = true;
		// A copy, since Angular's output has `early` on the class, where its type doesn't narrow.
		const meant = early;
		if (meant !== undefined && meant !== (realTime(firstValue) ?? "")) {
			// It's the time people meant, and it goes by the same rules.
			settle({ value: firstValue, text: fieldText(meant, locale), typing: false });
		} else {
			show(firstValue);
		}

		el.addEventListener(
			"input",
			(event) => {
				if (event.target !== control) return;
				whole.value = false;
				take(typed({ ...current(), text: seen }, rules.value, control.value));
			},
			// Before the framework's own listener, and the list's.
			{ signal, capture: true },
		);
		// People left the field, or pressed `Enter` in it.
		el.addEventListener(
			"change",
			(event) => {
				if (event.target === control) settle({ ...current(), text: control.value });
			},
			{ signal },
		);
		// The browser fires no `change` when people type the same text again, and it's still theirs to check.
		el.addEventListener(
			"focusout",
			(event) => {
				if (event.target === control && typing.value) {
					settle({ ...current(), text: control.value });
				}
			},
			{ signal },
		);
		// A form was checked, so what stopped it shows.
		el.addEventListener(
			"invalid",
			() => {
				typing.value = false;
			},
			// It doesn't bubble.
			{ signal, capture: true },
		);
		el.addEventListener(
			HIGHLIGHT,
			(event) => {
				active.value = (event as CustomEvent<string>).detail;
			},
			{ signal },
		);
		el.addEventListener(
			WHOLE,
			() => {
				whole.value = true;
			},
			{ signal },
		);
		el.addEventListener(
			OPENED,
			(event) => {
				const isOpen = (event as CustomEvent<boolean>).detail;
				state.value = isOpen ? "open" : "closed";
				if (!isOpen) whole.value = false;
			},
			{ signal },
		);
		el.addEventListener(
			PICK,
			(event) => {
				const next = fieldText((event as CustomEvent<string>).detail, locale);
				control.value = next;
				settle({ ...current(), text: next });
			},
			{ signal },
		);
		el.addEventListener(
			RESET,
			() => {
				show(firstValue);
				// The browser emptied the input, and a framework that already holds this text draws nothing.
				control.value = fieldText(firstValue, locale);
				if (value.value !== firstValue) value.value = firstValue;
			},
			{ signal },
		);
		el.addEventListener(
			CHANGED,
			() => {
				const isNew = value.value !== given;
				given = value.value;
				if (isNew && value.value !== settled) {
					show(value.value);
					return;
				}
				// Nothing changes under people's hands. It counts once they stop, as `settle` reads it.
				if (typing.value) return;
				if (written !== locale) {
					const before = written;
					written = locale;
					take(translated(current(), before, rules.value));
				}
				// A limit moved, and a time it refused is right now.
				const { right } = fieldView(current(), rules.value);
				if (right && !realTime(value.value) && right !== settled) settle(current());
			},
			{ signal },
		);
		connectTimePicker(el, signal, (count) => countText(count, words.value));
		if (isDev) {
			const named = !!(ariaLabel || ariaLabelledby) || hasLabel(el);
			const limits = { min, max, openAt, unavailable, interval };
			for (const problem of timePickerProblems(value.value, limits, named)) {
				console.warn(`[ITimePicker] ${problem}`, el);
			}
		}
	});

	// The page set another value, language or limit.
	watch(
		() => [value.value, locale, min, max, unavailable],
		() => {
			if (element) tellChanged(element);
		},
	);
	// The page may lock the field with its list open, as it saves.
	watch(
		() => [readonly, disabled],
		() => {
			if (element) tellLocked(element);
		},
	);
	watch(
		() => view.value,
		(next) => {
			if (element) writeForm(element, next.stop, next.sent);
		},
		{ flush: "post" },
	);
	onUnmounted(() => {
		controller?.abort();
		if (element) disconnectTimePicker(element);
		element = undefined;
	});

	return (
		<div ref={root} data-size={size}>
			<div data-slot="field" class={classes?.field} data-state={state.value}>
				<input
					data-slot="control"
					id={id}
					type={scripted.value ? "text" : "time"}
					role={hasList.value ? "combobox" : undefined}
					name={scripted.value ? undefined : name}
					form={form}
					min={scripted.value ? undefined : realTime(min)}
					max={scripted.value ? undefined : realTime(max)}
					autocomplete="off"
					autocapitalize="off"
					spellcheck="false"
					v-model={text.value}
					required={required}
					disabled={disabled}
					readonly={readonly}
					aria-autocomplete={hasList.value ? "list" : undefined}
					aria-expanded={hasList.value ? (state.value === "open" ? "true" : "false") : undefined}
					aria-controls={hasList.value ? `${id}-panel` : undefined}
					aria-activedescendant={activeId(id, active.value, times.value)}
					aria-label={ariaLabel}
					aria-labelledby={ariaLabelledby}
					aria-describedby={describedBy.value}
					aria-invalid={ariaInvalid || view.value.error ? "true" : undefined}
				/>
				{hasList.value ? (
					<button
						type="button"
						data-slot="arrow"
						tabindex="-1"
						aria-label={words.value.open}
						aria-expanded={state.value === "open" ? "true" : "false"}
						aria-controls={`${id}-panel`}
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
								<path d="M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z" />
							</svg>
						)}
					</button>
				) : null}
				{hasList.value ? (
					<div
						id={`${id}-panel`}
						data-slot="panel"
						popover="manual"
						role="listbox"
						aria-label={words.value.list}
						lang={locale}
					>
						{times.value.map((each) => (
							<div
								key={each.time}
								id={optionId(id, each.time)}
								data-slot="option"
								role="option"
								data-time={each.time}
								data-start={each.time === start.value ? "" : undefined}
								data-active={each.time === active.value ? "true" : undefined}
								aria-selected={each.time === view.value.sent ? "true" : "false"}
								aria-disabled={each.reason ? "true" : undefined}
							>
								{/* The space keeps the two apart in the option's name. */}
								<span data-slot="option-label">{each.text}</span>{" "}
								{each.reason ? <span data-slot="reason">{each.reason}</span> : null}
								<svg
									data-slot="check"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
									aria-hidden="true"
								>
									<path d="M20 6 9 17l-5-5" />
								</svg>
							</div>
						))}
					</div>
				) : null}
				{scripted.value && name && !disabled ? (
					<input type="hidden" data-slot="value" name={name} form={form} value={view.value.sent} />
				) : null}
			</div>
			<p
				data-slot="message"
				id={`${id}-message`}
				lang={locale}
				data-error={view.value.error ? "" : undefined}
			>
				{view.value.message}
			</p>
		</div>
	);
}
