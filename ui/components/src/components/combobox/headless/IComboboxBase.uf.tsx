import {
	computed,
	defineEmits,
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

import { listboxSections } from "../../../options/listbox";
import type { SelectOption, SelectTagItem } from "../../select/types.ts";
import {
	allValues,
	fillLabel,
	firstValue,
	flatOptions,
	pickedOptions,
	tagsFor,
} from "../../select/value";
import ITagBase from "../../tag/headless/ITagBase.uf.tsx";
import {
	comboboxProblems,
	configureCombobox,
	connectCombobox,
	CREATE_EVENT,
	disconnectCombobox,
	HIGHLIGHT_EVENT,
	settleCombobox,
	TEXT_EVENT,
	VALUE_EVENT,
} from "../layer";
import {
	creatableText,
	CREATE_INDEX,
	displayText,
	queryOf,
	resolveValues,
	rowsOf,
	sameOptions,
	sameValues,
	visibleSections,
} from "../match";
import type { ComboboxBaseProps } from "../types.ts";

// A text field with `role="combobox"`, a toggle button, a `popover="manual"` panel with
// `role="listbox"`, and a hidden native `<select>`, which does the form's work: it submits the picked
// values, it's required and it resets. The `<select>` renders on the server too, with every option in
// it, so a form submits its value before any script runs, and on Astro.
//
// `match.ts` says which options the panel shows, and `layer.ts` does everything else in the page, from
// the keys to the panel's place. It tells this component what changed with an event on the root, and
// the listeners below only write refs, so the watchers do the rest with this render's values.
//
// The ids come from `id`, or else `name`: `<base>-panel`, `<base>-option-<n>` and `<base>-group-<n>`,
// with `n` from the place in `options`, so the server and the browser agree and an option keeps its id
// as the list narrows. `id`, the ARIA and `autocomplete` go on the text field, and `name` on the
// `<select>`. `form` goes on both, so `Enter` in the text submits the form the value is in. Every
// attribute the Combobox doesn't declare, classes and styles included, goes on the root.
export default function IComboboxBase({
	id,
	name,
	options,
	multiple = false,
	placeholder,
	size = "md",
	disabled = false,
	readonly = false,
	required = false,
	allowCustomValue = false,
	creatable = false,
	filter = true,
	form,
	autocomplete = "off",
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
	createLabel = 'Create "{text}"',
	emptyLabel = "No results",
	resultLabel = "{count} result",
	resultsLabel = "{count} results",
	toggleLabel = "Suggestions",
	removeLabel = "Remove {label}",
	removedLabel = "{label} removed",
}: ComboboxBaseProps) {
	/** The value: a string, or an array of them with `multiple`. Bound or not. */
	const value = defineModel<string | Array<string>>("value", { default: "" });
	/** What people typed, or `""` while the field shows its value. Bound or not. */
	const text = defineModel<string>("text", { default: "" });
	const emit = defineEmits<{ create: [text: string] }>();
	const slots = defineSlots<{
		/** An icon before the text, hidden from assistive technologies. */
		leading?(): Element;
		/** The chevron in the toggle button, which turns as the panel opens. */
		arrow?(): Element;
		/** How an option reads in the panel. The check mark stays beside it. */
		option?(props: { option: SelectOption; selected: boolean; active: boolean }): Element;
		/** How a picked value reads in its tag. The remove button stays beside it. */
		tag?(props: { option: SelectOption }): Element;
		/** How a group's heading reads. */
		groupLabel?(props: { label: string }): Element;
		/** The rule between options or groups. */
		separator?(): Element;
		/**
		 * An option's icon, shown before its label in the panel, before the picked value's text and in
		 * its tag, and hidden from assistive technologies.
		 */
		icon?(props: { option: SelectOption }): Element;
		/**
		 * Replaces each tag, for a styled Combobox. Keep the tag's `data-slot="tag"` and its remove
		 * button's `data-slot="remove"`.
		 */
		tagItem?(props: SelectTagItem & { disabled: boolean }): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let stopListening: AbortController | undefined;
	// The last value and text given to the models. A page's answer can arrive after people have typed
	// more, so one that only repeats these changes nothing.
	let sentValue = allValues(value.value);
	let sentText = text.value;
	// Whether people are typing, as of now: a watcher can run after they've typed the next letter.
	let typing = text.value !== "";

	// The `<select>` binds a single value or several, so each has its own copy. Watchers keep them and
	// the model in step, and stop once both hold the same values.
	const one = ref(firstValue(value.value));
	const many = ref(allValues(value.value));
	/** The values it started with, which stay in the `<select>` for a form's reset. */
	const first = ref(allValues(value.value));
	/** The picked options as they were last seen, for a list that narrows from outside. */
	const known = ref(pickedOptions(options, allValues(value.value)));

	const keepsText = computed(() => creatable || (allowCustomValue && !multiple));
	const picked = computed(() => {
		const single = one.value;
		const several = many.value;
		return resolveValues(
			options,
			multiple ? several : allValues(single),
			keepsText.value,
			known.value,
		);
	});
	const display = computed(() => displayText(picked.value, multiple));
	/** The text people are typing, or `undefined` while the field shows its value. */
	const draft = ref<string | undefined>(text.value || undefined);
	/** The text field's text. */
	const field = ref(text.value || display.value);
	/** The value's text while the field shows it, and `undefined` while people are typing. */
	const settled = computed(() => {
		const label = display.value;
		return draft.value === undefined ? label : undefined;
	});
	const query = computed(() => {
		const label = display.value;
		return queryOf(draft.value ?? label, label);
	});

	const base = computed(() => id ?? name ?? "");
	const panelId = computed(() => (base.value ? `${base.value}-panel` : undefined));
	const createId = computed(() => (base.value ? `${base.value}-option-create` : undefined));
	const sections = computed(() =>
		visibleSections(listboxSections(options, base.value), filter ? query.value : ""),
	);
	const newText = computed(() => creatableText(options, picked.value, query.value, creatable));
	const empty = computed(
		() => !newText.value && sections.value.every((section) => rowsOf(section).length === 0),
	);
	const tagItems = computed(() => tagsFor(picked.value, removeLabel, readonly));
	const nativeOptions = computed(() => flatOptions(options));
	/** Values that are no option, now or as it started, so the `<select>` can hold them too. */
	const extraOptions = computed(() =>
		resolveValues(
			options,
			[...new Set([...picked.value.map((option) => option.value), ...first.value])],
			keepsText.value,
			picked.value,
		).filter((option) => !nativeOptions.value.some((each) => each.value === option.value)),
	);
	/** The icon beside the text goes as soon as the text is no longer the value's label. */
	const fieldOption = computed(() =>
		!multiple && picked.value[0] && field.value === display.value ? picked.value[0] : undefined,
	);

	const state = ref<"open" | "closed">("closed");
	const active = ref(-1);
	const activeId = computed(() => {
		if (state.value !== "open" || !base.value) {
			return undefined;
		}
		if (active.value === CREATE_INDEX) {
			return newText.value ? createId.value : undefined;
		}
		return active.value >= 0 ? `${base.value}-option-${active.value}` : undefined;
	});
	const settings = computed(() => ({
		options,
		picked: picked.value,
		multiple,
		filter,
		allowCustomValue,
		creatable,
		createLabel,
		emptyLabel,
		resultLabel,
		resultsLabel,
		removedLabel,
	}));
	/** The last text the create option added, in an object, so the same text twice is two of them. */
	const created = ref<{ text: string } | undefined>(undefined);

	// Before the value's own watchers, so an app hears about a new value before it's picked.
	watch(
		() => created.value,
		(next) => {
			if (next) emit("create", next.text);
		},
	);
	watch(
		() => value.value,
		(next) => {
			const values = allValues(next);
			const repeats = sameValues(values, sentValue);
			sentValue = values;
			if (repeats) return;
			one.value = firstValue(next);
			many.value = values;
			// Several values show as tags, so what people are typing stays.
			if (multiple) return;
			typing = false;
			draft.value = undefined;
		},
	);
	watch(
		() => one.value,
		(next) => {
			if (multiple || next === firstValue(value.value)) return;
			sentValue = allValues(next);
			value.value = next;
		},
	);
	watch(
		() => many.value,
		(next) => {
			if (!multiple || sameValues(next, allValues(value.value))) return;
			sentValue = next;
			value.value = next;
		},
	);
	watch(
		() => settled.value,
		(next) => {
			if (next !== undefined && !typing) field.value = next;
		},
	);
	watch(
		() => picked.value,
		(next) => {
			if (!sameOptions(next, known.value)) known.value = next;
		},
	);
	watch(
		() => text.value,
		(next) => {
			const repeats = next === sentText;
			sentText = next;
			if (repeats) return;
			typing = next !== "";
			draft.value = next || undefined;
			if (next) field.value = next;
		},
	);
	watch(
		() => query.value,
		(next) => {
			if (next === text.value) return;
			sentText = next;
			text.value = next;
		},
	);

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		stopListening = new AbortController();
		const { signal } = stopListening;
		// Listened to here rather than in the markup, since not every target hears a popover's toggle.
		el.querySelector(':scope > [role="listbox"]')?.addEventListener(
			"toggle",
			(event) => {
				state.value = (event as ToggleEvent).newState === "open" ? "open" : "closed";
			},
			{ signal },
		);
		el.addEventListener(
			HIGHLIGHT_EVENT,
			(event) => {
				active.value = (event as CustomEvent<number>).detail;
			},
			{ signal },
		);
		// The text field's own event, since React draws what one changes before the next key.
		const control = el.querySelector<HTMLInputElement>(':scope > input[role="combobox"]');
		control?.addEventListener(
			"input",
			() => {
				typing = true;
				field.value = control.value;
				draft.value = control.value;
			},
			{ signal },
		);
		el.addEventListener(
			TEXT_EVENT,
			(event) => {
				typing = false;
				field.value = (event as CustomEvent<string>).detail;
				draft.value = undefined;
			},
			{ signal },
		);
		el.addEventListener(
			CREATE_EVENT,
			(event) => {
				created.value = { text: (event as CustomEvent<string>).detail };
			},
			{ signal },
		);
		el.addEventListener(
			VALUE_EVENT,
			(event) => {
				const next = (event as CustomEvent<Array<string>>).detail;
				one.value = next[0] ?? "";
				many.value = next;
			},
			{ signal },
		);
		connectCombobox(el, settings.value);
		if (isDev) {
			for (const problem of comboboxProblems(el, settings.value)) {
				console.warn(`[ICombobox] ${problem}`, el);
			}
		}
	});

	// Once the options and the value are in the page, and before the value's change is finished.
	watch(
		() => settings.value,
		(next) => {
			if (element) configureCombobox(element, next);
		},
		{ flush: "post" },
	);
	watch(
		() => value.value,
		() => {
			if (element) settleCombobox(element);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		stopListening?.abort();
		if (element) disconnectCombobox(element);
		element = undefined;
	});

	return (
		<div ref={root} data-size={size} data-state={state.value}>
			{multiple ? (
				<select
					name={name}
					form={form}
					data-slot="native"
					multiple
					v-model={many.value}
					required={required}
					disabled={disabled}
					tabindex="-1"
					aria-hidden="true"
				>
					{nativeOptions.value.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
					{extraOptions.value.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
			) : (
				<select
					name={name}
					form={form}
					data-slot="native"
					v-model={one.value}
					required={required}
					disabled={disabled}
					tabindex="-1"
					aria-hidden="true"
				>
					{/* Stands for no value: what's selected while nothing is picked, which submits nothing and
					    is missing a value. */}
					<option value="" disabled hidden></option>
					{nativeOptions.value.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
					{extraOptions.value.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
			)}
			<input
				id={id}
				type="text"
				form={form}
				data-slot="control"
				role="combobox"
				autocomplete={autocomplete}
				autocapitalize="off"
				spellcheck="false"
				aria-autocomplete="list"
				aria-expanded={state.value === "open" ? "true" : "false"}
				aria-controls={panelId.value}
				aria-activedescendant={activeId.value}
				aria-label={ariaLabel}
				aria-describedby={ariaDescribedby}
				aria-invalid={ariaInvalid ? "true" : undefined}
				aria-required={required ? "true" : undefined}
				aria-readonly={readonly ? "true" : undefined}
				placeholder={placeholder}
				disabled={disabled}
				readonly={readonly}
				v-model={field.value}
			/>
			{slots.icon && fieldOption.value ? (
				<span data-slot="icon" aria-hidden="true">
					{slots.icon?.({ option: fieldOption.value })}
				</span>
			) : null}
			{/* After the text field, so Tab reaches the remove buttons after it. */}
			{multiple && picked.value.length ? (
				<span data-slot="tags">
					{tagItems.value.map((item) => (
						// A holder for each tag, so a styled Combobox can draw its own in the `tagItem` slot.
						<span key={item.option.value} data-slot="tag-item">
							{slots.tagItem ? (
								<>
									{slots.tagItem?.({
										option: item.option,
										removable: item.removable,
										removeLabel: item.removeLabel,
										disabled,
									})}
								</>
							) : (
								<ITagBase
									data-slot="tag"
									label={item.option.label}
									size={size}
									removable={item.removable}
									removeLabel={item.removeLabel}
									disabled={disabled}
								>
									{{
										default: () => (
											<>
												{slots.icon ? (
													<span data-slot="icon" aria-hidden="true">
														{slots.icon?.({ option: item.option })}
													</span>
												) : null}
												{slots.tag?.({ option: item.option }) ?? item.option.label}
											</>
										),
									}}
								</ITagBase>
							)}
						</span>
					))}
				</span>
			) : null}
			{slots.leading ? (
				<span data-slot="leading" aria-hidden="true">
					{slots.leading?.()}
				</span>
			) : null}
			{/* Out of the tab order, since the text field's keys do all it does. */}
			<button
				type="button"
				data-slot="arrow"
				tabindex="-1"
				aria-label={toggleLabel}
				aria-expanded={state.value === "open" ? "true" : "false"}
				aria-controls={panelId.value}
				disabled={disabled || readonly}
			>
				{slots.arrow?.() ?? (
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="m6 9 6 6 6-6" />
					</svg>
				)}
			</button>
			{/* A child of the root, so a class on the root reaches its tokens. `popover="manual"`, since a
			    press in the text is outside it, and `auto` would close it there. */}
			<div
				id={panelId.value}
				data-slot="panel"
				popover="manual"
				role="listbox"
				aria-multiselectable={multiple ? "true" : undefined}
			>
				{sections.value.map((section) => (
					// A separator gets `role="none"`, since a listbox allows no separator child.
					<div
						key={section.key}
						role={section.label === undefined ? "none" : "group"}
						data-slot={
							section.separator ? "separator" : section.label === undefined ? undefined : "group"
						}
						aria-labelledby={section.label === undefined || !base.value ? undefined : section.id}
					>
						{section.separator ? <>{slots.separator?.()}</> : null}
						{section.label === undefined ? null : (
							<div
								id={base.value ? section.id : undefined}
								role="presentation"
								data-slot="group-label"
							>
								{slots.groupLabel?.({ label: section.label }) ?? section.label}
							</div>
						)}
						{rowsOf(section).map((row) => (
							<div
								key={row.option.value}
								id={base.value ? row.id : undefined}
								data-slot="option"
								role="option"
								aria-selected={picked.value.includes(row.option) ? "true" : "false"}
								aria-disabled={row.option.disabled ? "true" : undefined}
								data-active={activeId.value === row.id ? "true" : undefined}
							>
								{slots.icon ? (
									<span data-slot="icon" aria-hidden="true">
										{slots.icon?.({ option: row.option })}
									</span>
								) : null}
								<span data-slot="option-label">
									{slots.option?.({
										option: row.option,
										selected: picked.value.includes(row.option),
										active: activeId.value === row.id,
									}) ?? row.option.label}
								</span>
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
				))}
				{newText.value ? (
					<div
						id={createId.value}
						data-slot="option"
						data-create=""
						role="option"
						aria-selected="false"
						data-active={active.value === CREATE_INDEX ? "true" : undefined}
					>
						<span data-slot="option-label">{fillLabel(createLabel, "text", newText.value)}</span>
					</div>
				) : null}
				{/* A listbox holds options only, so this is hidden, and the live region reads it. */}
				{empty.value ? (
					<div data-slot="empty" aria-hidden="true">
						{emptyLabel}
					</div>
				) : null}
			</div>
		</div>
	);
}
