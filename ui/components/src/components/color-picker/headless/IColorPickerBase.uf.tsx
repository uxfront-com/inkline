import {
	computed,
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

import IPopoverBase from "../../popover/headless/IPopoverBase.uf.tsx";
import { earlyColor } from "../early";
import {
	CHANGED,
	connectField,
	hasLabel,
	RESET,
	RESTART,
	SETTLED,
	tell,
	tellPanel,
	textFrom,
	toTextField,
	writeForm,
	writeText,
} from "../layer";
import type { SettledColor } from "../layer.ts";
import {
	colorPickerProblems,
	entryFor,
	fieldView,
	heldFrom,
	isSame,
	joinIds,
	labelsFor,
	typed,
} from "../state";
import type { FieldEntry, FieldRules } from "../state.ts";
import type { ColorPickerBaseProps } from "../types.ts";
import IColorPickerPanelBase from "./IColorPickerPanelBase.uf.tsx";

// A text field that reads a color however people write it, a button that shows the color and opens the
// panel in a Popover, and a line that says the color in words or what's wrong. `color.ts` reads and names
// a color, `state.ts` works out everything the field shows and sends, and `layer.ts` does what it does
// in the page.
//
// The server can't read what people type, so it sends the browser's own `<input type="color">`, or a
// text field that checks hex where that one won't do: with no color, with `alpha`, and read-only, which
// HTML ignores on a color field. The script turns either into a text field that reads more, and keeps a
// color people entered before that. On Astro, which runs no client code, that first field is what people
// get, and its form sends the same hex.
//
// The listeners are on the root, added once it's mounted. Each edit puts its error and its color in the
// page at once, since `Enter` submits in the same task as the `change` it causes, before any framework
// draws.
export default function IColorPickerBase({
	id,
	name,
	form,
	alpha = false,
	inline = false,
	swatches = [],
	eyedropper = true,
	locale = "en-US",
	labels,
	required = false,
	disabled = false,
	readonly = false,
	size = "md",
	ariaLabel,
	ariaLabelledby,
	ariaDescribedby,
	ariaInvalid = false,
	classes,
}: ColorPickerBaseProps) {
	/** The color as `#rrggbb`, or `#rrggbbaa` with `alpha` when it isn't opaque. It's `""` for none. */
	const value = defineModel<string>("value", { default: "" });
	const emit = defineEmits<{
		/** Once at the end of a change, with the color: a drag, a key, a typed color, a swatch or a pick from the screen. Save on this one. */
		commit: [value: string];
	}>();
	const slots = defineSlots<{
		/** The icon in the eyedropper's button. */
		icon?(): Element;
		/** Replaces the popup: a Popover with the id `<id>-popup` and a panel in it. With `inline`, it's the panel alone. */
		popup?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let controller: AbortController | undefined;
	const firstValue = heldFrom(value.value, alpha);
	// Read here, since some frameworks write the first value over it before they mount.
	const early = earlyColor(id);

	const scripted = ref(false);
	const text = ref(heldFrom(value.value, alpha));
	const typing = ref(false);
	const closest = ref(false);

	const held = computed(() => heldFrom(value.value, alpha));
	const words = computed(() => labelsFor(labels));
	const rules = computed<FieldRules>(() => ({
		alpha,
		disabled,
		readonly,
		locale,
		scripted: scripted.value,
		words: words.value,
	}));
	const view = computed(() =>
		fieldView(
			{
				held: held.value,
				text: text.value,
				typing: typing.value,
				closest: closest.value,
			},
			rules.value,
		),
	);

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		controller = new AbortController();
		const { signal } = controller;

		// These are in here, and not in the component, since Qwik makes a component's function async for a
		// listener, and the next key or the submit would come before it.
		/** What's in the field. Its `held` is the color the page and the field last agreed on. */
		let entry = entryFor(firstValue);
		let answers = 0;
		/** Puts what's in the field in the page, for the form, then in the state. */
		const put = (next: FieldEntry) => {
			entry = next;
			const { stop, sent } = fieldView(next, rules.value);
			writeForm(el, stop, sent);
			text.value = next.text;
			typing.value = next.typing;
			closest.value = next.closest;
		};
		const show = (color: string) => {
			put(entryFor(color));
			writeText(el, color);
		};
		/** When the page doesn't take a change, the field goes back to the color the page holds. */
		const hearAnswer = () => {
			answers += 1;
			const answer = answers;
			void nextTick().then(() => {
				if (signal.aborted || answer !== answers || isSame(held.value, entry.held)) return;
				show(held.value);
			});
		};
		/** People left the field or pressed `Enter`. Text that's refused stays as they wrote it. */
		const settle = () => {
			const { color, problem, isWide } = fieldView(entry, rules.value);
			// The same text again has nothing new to say, and may be the closest color to what people typed.
			if (problem || entry.text === entry.held) {
				put({ ...entry, typing: false });
				return;
			}
			const isNew = !isSame(color, entry.held);
			const next = isNew ? color : entry.held;
			put({ held: next, text: next, typing: false, closest: isWide });
			writeText(el, next);
			if (!isNew) return;
			value.value = color;
			emit("commit", color);
			hearAnswer();
		};

		scripted.value = true;
		toTextField(el);
		// A color people entered before the script is the one they meant, and it goes by the same rules. The
		// browser writes its own color field in lower case, which isn't a change.
		const given = early;
		if (given !== undefined && !isSame(given, firstValue)) {
			writeText(el, given);
			put({ ...entry, text: given });
			settle();
		} else {
			show(firstValue);
		}
		connectField(el, signal);
		el.addEventListener(
			"input",
			(event) => {
				const next = textFrom(el, event.target);
				if (next !== undefined) put(typed(entry, rules.value, next));
			},
			{ signal },
		);
		el.addEventListener(
			"change",
			(event) => {
				if (textFrom(el, event.target) !== undefined) settle();
			},
			{ signal },
		);
		// The browser fires no `change` when people type the same text again, and it's still theirs to check.
		el.addEventListener(
			"focusout",
			(event) => {
				if (entry.typing && textFrom(el, event.target) !== undefined) settle();
			},
			{ signal },
		);
		// A form was checked, so what stopped it shows.
		el.addEventListener(
			"invalid",
			(event) => {
				if (textFrom(el, event.target) !== undefined) put({ ...entry, typing: false });
			},
			// It doesn't bubble.
			{ signal, capture: true },
		);
		// The panel's change has ended, which clears an error even on the color there was.
		el.addEventListener(
			SETTLED,
			(event) => {
				const { color, isNew } = (event as CustomEvent<SettledColor>).detail;
				show(isSame(color, entry.held) ? entry.held : color);
				if (isNew) emit("commit", color);
				hearAnswer();
			},
			{ signal },
		);
		el.addEventListener(
			RESET,
			() => {
				const isNew = !isSame(held.value, firstValue) || !isSame(entry.held, firstValue);
				show(firstValue);
				if (isNew) value.value = firstValue;
				// Its hue too, which the hex of a gray can't say.
				tellPanel(el, RESTART, firstValue);
			},
			{ signal },
		);
		// The panel or the page set another color.
		el.addEventListener(
			CHANGED,
			() => {
				if (!isSame(held.value, entry.held)) show(held.value);
			},
			{ signal },
		);
		if (isDev) {
			if (!ariaLabel && !ariaLabelledby && !hasLabel(el)) {
				console.warn(
					"[IColorPicker] has no name. Give it a <label for>, or put it in a Field.",
					el,
				);
			}
			// Here for the first props, since a watcher's first run would warn on the server too.
			for (const problem of colorPickerProblems(value.value, { alpha, swatches })) {
				console.warn(`[IColorPicker] ${problem}`, el);
			}
		}
	});
	watch(
		() => held.value,
		() => {
			if (element) tell(element, CHANGED);
		},
	);
	// Another language or `alpha` can change the error with no edit.
	watch(
		() => view.value,
		(next) => {
			if (element) writeForm(element, next.stop, next.sent);
		},
		{ flush: "post" },
	);
	watch(
		() => colorPickerProblems(value.value, { alpha, swatches }).join("\n"),
		(problems) => {
			if (isDev) {
				if (problems) console.warn(`[IColorPicker] ${problems}`);
			}
		},
	);
	onUnmounted(() => {
		controller?.abort();
		element = undefined;
	});

	return (
		<div ref={root} data-size={size} data-inline={inline ? "" : undefined}>
			<div data-slot="field" class={classes?.field}>
				{scripted.value && !readonly && !inline ? (
					<button
						type="button"
						data-slot="toggle"
						popovertarget={`${id}-popup`}
						aria-haspopup="dialog"
						aria-expanded="false"
						aria-label={view.value.buttonName}
						disabled={disabled}
						style={{ "--color-picker--swatch": held.value || "transparent" }}
					/>
				) : null}
				{scripted.value && (readonly || inline) ? (
					<span
						data-slot="preview"
						aria-hidden="true"
						style={{ "--color-picker--swatch": held.value || "transparent" }}
					/>
				) : null}
				{/* `type` comes before the text, since a color field turns any other text into black. */}
				<input
					class="input-field"
					data-slot="control"
					id={id}
					type={view.value.native ? "color" : "text"}
					name={scripted.value ? undefined : name}
					form={form}
					pattern={view.value.pattern}
					autocomplete="off"
					spellcheck="false"
					v-model={text.value}
					required={required}
					disabled={disabled}
					readonly={readonly}
					aria-label={ariaLabel}
					aria-labelledby={ariaLabelledby}
					aria-describedby={joinIds(ariaDescribedby, `${id}-message`)}
					aria-invalid={ariaInvalid || view.value.error ? "true" : undefined}
				/>
				{scripted.value && !readonly && !inline
					? (slots.popup?.() ?? (
							<IPopoverBase
								id={`${id}-popup`}
								title={words.value.open}
								closeLabel={words.value.close}
							>
								<IColorPickerPanelBase
									id={id}
									alpha={alpha}
									swatches={swatches}
									eyedropper={eyedropper}
									locale={locale}
									labels={labels}
									disabled={disabled}
									size={size}
									v-model:value={value.value}
								>
									{{ icon: slots.icon }}
								</IColorPickerPanelBase>
							</IPopoverBase>
						))
					: null}
				{/* What the form sends. A disabled field sends nothing, as a native one does. */}
				{scripted.value && name && !disabled ? (
					<input type="hidden" data-slot="value" name={name} form={form} value={view.value.sent} />
				) : null}
			</div>
			{/* It isn't a live region. People hear it with the field it describes, and it never talks over the next one. */}
			<p
				data-slot="message"
				id={`${id}-message`}
				lang={locale}
				data-error={view.value.error ? "" : undefined}
			>
				{view.value.message}
			</p>
			{scripted.value && !readonly && inline
				? (slots.popup?.() ?? (
						<IColorPickerPanelBase
							id={id}
							alpha={alpha}
							swatches={swatches}
							eyedropper={eyedropper}
							locale={locale}
							labels={labels}
							disabled={disabled}
							size={size}
							v-model:value={value.value}
						>
							{{ icon: slots.icon }}
						</IColorPickerPanelBase>
					))
				: null}
		</div>
	);
}
