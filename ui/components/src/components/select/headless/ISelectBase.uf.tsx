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

import { listboxSections } from "../../../options/listbox";
import ITagBase from "../../tag/headless/ITagBase.uf.tsx";
import {
	closeSelect,
	connectSelect,
	disconnectSelect,
	HIGHLIGHT_EVENT,
	refreshSelect,
	selectProblems,
	settleSelect,
} from "../layer";
import type { SelectBaseProps, SelectOption, SelectTagItem } from "../types.ts";
import {
	allValues,
	firstValue,
	nativeGroups,
	tagsFor,
	pickedOptions,
	sectionRows,
	summary,
} from "../value";

// A field that holds two controls, a native `<select>` and a `<button role="combobox">`, and a
// `popover="auto"` panel with `role="listbox"`. The `<select>` does the form's work in both
// renderings: it submits, it's required and it resets, through its own binding to the value. The
// button and the panel draw what people see. Both controls are always in the markup, and only
// attributes move between them: `id`, the ARIA and `data-slot="control"` sit on the `<select>` until
// the component mounts, so a single Select works with no script, on Astro too, and on a touch screen
// with `nativeOnTouch`. Once it mounts on a fine pointer, they move to the button.
//
// `layer.ts` does everything else in the page, from the keys to the panel's place, and this follows
// along: `data-state` from the panel's `toggle`, and the highlight from `HIGHLIGHT_EVENT`, both heard
// once it mounts.
//
// The ids come from `id`, or else `name`: `<base>-panel`, `<base>-option-<n>` and
// `<base>-group-<n>`, with `n` from the place in `options`, so the server and the browser agree.
// `name`, `form` and `autocomplete` go on the `<select>`, and every attribute the Select doesn't
// declare, classes and styles included, on the root.
export default function ISelectBase({
	id,
	name,
	options,
	multiple = false,
	placeholder,
	size = "md",
	disabled = false,
	readonly = false,
	required = false,
	nativeOnTouch = true,
	form,
	autocomplete,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
	removeLabel = "Remove {label}",
	removedLabel = "{label} removed",
	countLabel = "{count} selected",
}: SelectBaseProps) {
	/** The value: a string, or an array of them with `multiple`. Bound or not. */
	const value = defineModel<string | Array<string>>("value", { default: "" });
	const slots = defineSlots<{
		/** An icon before the value, hidden from assistive technologies. It stays in both renderings. */
		leading?(): Element;
		/**
		 * How the picked value reads in the field, from the picked options, or `text`, what it reads
		 * otherwise. The native rendering draws its own text instead.
		 */
		selected?(props: { selected: Array<SelectOption>; text: string }): Element;
		/** The chevron, hidden from assistive technologies, which turns as the panel opens. */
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
		 * An option's icon, shown before its label in the panel, beside the picked value and in its
		 * tag, and hidden from assistive technologies. The native rendering draws text only.
		 */
		icon?(props: { option: SelectOption }): Element;
		/**
		 * Replaces each tag, for a styled Select. Keep the tag's `data-slot="tag"` and its remove
		 * button's `data-slot="remove"`.
		 */
		tagItem?(props: SelectTagItem & { disabled: boolean }): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let stopListening: AbortController | undefined;

	// Each `<select>` binds its own copy, since `multiple` can't be bound on one: a single value, and
	// several. Watchers keep them and the model in step, and an array keeps its identity, so they stop.
	const one = ref(firstValue(value.value));
	const many = ref(allValues(value.value));
	watch(
		() => value.value,
		(next) => {
			one.value = firstValue(next);
			many.value = allValues(next);
		},
	);
	watch(
		() => one.value,
		(next) => {
			if (!multiple && next !== value.value) value.value = next;
		},
	);
	watch(
		() => many.value,
		(next) => {
			if (multiple) value.value = next;
		},
	);

	const base = computed(() => id ?? name ?? "");
	const sections = computed(() => listboxSections(options, base.value));
	// The native picker draws groups as `<optgroup>`s. With a group in the list, every run of options
	// becomes one, so they keep their order. Without, the options stand on their own.
	const groups = computed(() => nativeGroups(sections.value));
	const looseRows = computed(() =>
		groups.value.length ? [] : sections.value.flatMap(sectionRows),
	);
	const picked = computed(() =>
		pickedOptions(options, multiple ? many.value : one.value ? [one.value] : []),
	);
	const text = computed(() => summary(picked.value, countLabel));
	// What the button reads with no `selected` slot: the value, or else the placeholder.
	const shown = computed(() => (picked.value.length ? text.value : (placeholder ?? "")));
	const tagItems = computed(() => tagsFor(picked.value, removeLabel, readonly));
	const panelId = computed(() => (base.value ? `${base.value}-panel` : undefined));
	const state = ref<"open" | "closed">("closed");
	const active = ref(-1);
	const activeId = computed(() =>
		state.value === "open" && active.value >= 0 && base.value
			? `${base.value}-option-${active.value}`
			: undefined,
	);
	// The pointer is taken as coarse until the component mounts, on the server and in the browser's
	// first render alike, so the two agree. CSS paints whichever control holds `data-slot="control"`.
	const mounted = ref(false);
	const coarse = ref(true);
	const canBeNative = computed(() => nativeOnTouch && !readonly);
	const native = computed(() =>
		mounted.value ? canBeNative.value && coarse.value : !multiple && !readonly,
	);

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		stopListening = new AbortController();
		const { signal } = stopListening;
		const pointer = window.matchMedia?.("(pointer: coarse)");
		coarse.value = pointer?.matches ?? false;
		pointer?.addEventListener(
			"change",
			() => {
				coarse.value = pointer.matches;
			},
			{ signal },
		);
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
		mounted.value = true;
		connectSelect(el);
		if (isDev) {
			for (const problem of selectProblems(el)) console.warn(`[ISelect] ${problem}`, el);
		}
	});

	// Moving to the native rendering, like when a tablet's keyboard is detached, closes the panel.
	watch(
		() => native.value,
		(next) => {
			if (element && next) closeSelect(element);
		},
	);

	// Once new options are in the page, the native ones that can't be picked are disabled.
	watch(
		() => options,
		() => {
			if (element) refreshSelect(element);
		},
		{ flush: "post" },
	);

	// Once the new value is in the page, so focus can land on the tag now in a removed one's place.
	watch(
		() => value.value,
		() => {
			if (element) settleSelect(element, removedLabel);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		stopListening?.abort();
		if (element) disconnectSelect(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			data-size={size}
			data-state={state.value}
			data-native={canBeNative.value ? "" : undefined}
		>
			{multiple ? (
				<select
					id={native.value ? id : undefined}
					name={name}
					form={form}
					autocomplete={autocomplete}
					data-slot={native.value ? "control" : "native"}
					multiple
					v-model={many.value}
					required={required}
					disabled={disabled}
					tabindex={native.value ? undefined : -1}
					aria-hidden={native.value ? undefined : "true"}
					aria-label={native.value ? ariaLabel : undefined}
					aria-describedby={native.value ? ariaDescribedby : undefined}
					aria-invalid={native.value && ariaInvalid ? "true" : undefined}
				>
					{groups.value.map((section, index) => (
						<optgroup key={`group-${index}`} label={section.label}>
							{section.rows.map((row) => (
								<option
									key={row.option.value}
									value={row.option.value}
									data-disabled={row.option.disabled ? "" : undefined}
								>
									{row.option.label}
								</option>
							))}
						</optgroup>
					))}
					{looseRows.value.map((row) => (
						<option
							key={row.option.value}
							value={row.option.value}
							data-disabled={row.option.disabled ? "" : undefined}
						>
							{row.option.label}
						</option>
					))}
				</select>
			) : (
				<select
					id={native.value ? id : undefined}
					name={name}
					form={form}
					autocomplete={autocomplete}
					data-slot={native.value ? "control" : "native"}
					v-model={one.value}
					required={required}
					disabled={disabled}
					tabindex={native.value ? undefined : -1}
					aria-hidden={native.value ? undefined : "true"}
					aria-label={native.value ? ariaLabel : undefined}
					aria-describedby={native.value ? ariaDescribedby : undefined}
					aria-invalid={native.value && ariaInvalid ? "true" : undefined}
				>
					{/* Stands for no value: disabled, so a picker can't choose it, and what's selected while
					    nothing is, the one choice that submits nothing and is missing a value. */}
					<option value="" disabled hidden>
						{placeholder}
					</option>
					{groups.value.map((section, index) => (
						<optgroup key={`group-${index}`} label={section.label}>
							{section.rows.map((row) => (
								<option
									key={row.option.value}
									value={row.option.value}
									data-disabled={row.option.disabled ? "" : undefined}
								>
									{row.option.label}
								</option>
							))}
						</optgroup>
					))}
					{looseRows.value.map((row) => (
						<option
							key={row.option.value}
							value={row.option.value}
							data-disabled={row.option.disabled ? "" : undefined}
						>
							{row.option.label}
						</option>
					))}
				</select>
			)}
			{/* A <button>, since a Field's <label for> can only name a labelable element. Its text is
			    the combobox's value, and its label its name. */}
			<button
				id={native.value ? undefined : id}
				type="button"
				data-slot={native.value ? undefined : "control"}
				role="combobox"
				aria-haspopup="listbox"
				aria-expanded={state.value === "open" ? "true" : "false"}
				aria-controls={panelId.value}
				aria-activedescendant={activeId.value}
				aria-label={native.value ? undefined : ariaLabel}
				aria-describedby={native.value ? undefined : ariaDescribedby}
				aria-invalid={!native.value && ariaInvalid ? "true" : undefined}
				aria-required={required ? "true" : undefined}
				aria-readonly={readonly ? "true" : undefined}
				aria-hidden={native.value ? "true" : undefined}
				tabindex={native.value ? -1 : undefined}
				disabled={disabled}
			>
				{slots.icon && !multiple && picked.value[0] ? (
					<span data-slot="icon" aria-hidden="true">
						{slots.icon?.({ option: picked.value[0] })}
					</span>
				) : null}
				<span
					data-slot="value"
					data-placeholder={picked.value.length ? undefined : ""}
					data-tags={multiple && picked.value.length ? "" : undefined}
				>
					{slots.selected?.({ selected: picked.value, text: shown.value }) ?? shown.value}
				</span>
			</button>
			{/* Beside the button, since a <button> can't hold other buttons, and after it, so Tab
			    reaches the remove buttons after the control. */}
			{multiple && picked.value.length ? (
				<span data-slot="tags">
					{tagItems.value.map((item) => (
						// A holder for each tag, so a styled Select can draw its own in the `tagItem` slot.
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
			<span data-slot="arrow" aria-hidden="true">
				{slots.arrow?.() ?? (
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="m6 9 6 6 6-6" />
					</svg>
				)}
			</span>
			{/* A child of the root, so a class on the root reaches its tokens. `popover="auto"` puts it
			    in the top layer and closes it on a press outside. */}
			<div
				id={panelId.value}
				data-slot="panel"
				popover="auto"
				role="listbox"
				aria-multiselectable={multiple ? "true" : undefined}
			>
				{sections.value.map((section, index) => (
					// A separator gets `role="none"`, since a listbox allows no separator child.
					<div
						key={`section-${index}`}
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
						{sectionRows(section).map((row) => (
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
			</div>
		</div>
	);
}
