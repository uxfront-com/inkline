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

import { earlyNumber } from "../early";
import {
	CHANGED,
	connectNumberInput,
	disconnectNumberInput,
	ENTERED,
	focusControl,
	hasFocus,
	hush,
	isControl,
	nameOf,
	RENAMED,
	RESET,
	saySoon,
	SETTLED,
	STEP,
	tellChanged,
	textIn,
	writeForm,
	writeText,
} from "../layer";
import type { StepDetail } from "../layer.ts";
import { stepped } from "../parse";
import {
	buttonName,
	fieldView,
	heldOf,
	isAtEnd,
	joinIds,
	keyOf,
	keypadFor,
	numberInputProblems,
	plainText,
	rewritten,
	rulesFor,
	textOf,
} from "../state";
import type { FieldRules } from "../state.ts";
import type { NumberInputBaseProps } from "../types.ts";

// A text input for a number, a button on each side that steps it, and a line that says what's wrong.
// `parse.ts` reads and writes the text, `state.ts` says what it means, and `layer.ts` does what it
// does in the page.
//
// The server can't read what people type, so it sends the browser's own `<input type="number">`, with
// no buttons and an empty line. The script puts a text input in its place as it starts, and keeps a
// number people typed before that. They're two inputs on a condition, since Unframework refuses a
// `v-model` on one whose `type` may be `number` (`UF3042`). On Astro, which runs no client code, the
// native field is what people get, and its form sends the same number.
//
// The listeners are on the root, added once it's mounted. Each edit puts its error and its number in
// the page at once, since `Enter` submits in the same task, before any framework draws.
export default function INumberInputBase({
	id,
	name,
	form,
	min,
	max,
	step = 1,
	largeStep,
	decimals = 0,
	grouping = true,
	steppers = true,
	locale = "en-US",
	placeholder,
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
}: NumberInputBaseProps) {
	/** The number. It's `null` for an empty field, and while the text isn't a number people may enter. */
	const value = defineModel<number | null>("value", { default: null });
	const emit = defineEmits<{
		/** Once a change ends: people left the field, pressed `Enter` or let go of a key or a button. */
		commit: [value: number | null];
	}>();
	const slots = defineSlots<{
		/** A unit before the number, like a currency. It's decorative, so the label or the hint says it too. */
		leading?(): Element;
		/** A unit after the number, like kg or %. */
		trailing?(): Element;
		/** The icon in the button that steps down. */
		decreaseIcon?(): Element;
		/** The icon in the button that steps up. */
		increaseIcon?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let controller: AbortController | undefined;
	let finish: (() => void) | undefined;
	const firstValue = heldOf(value.value);
	// Read here, since some frameworks write the first value over it before they mount.
	const early = earlyNumber(id);

	const scripted = ref(false);
	const text = ref(plainText(heldOf(value.value)));
	/** Whether people are still typing, so an error doesn't show yet. */
	const typing = ref(false);
	const label = ref("");

	const rules = computed<FieldRules>(() =>
		rulesFor({ min, max, step, largeStep, decimals, grouping, locale, labels }),
	);
	const view = computed(() => fieldView({ value: value.value, text: text.value }, rules.value));
	/** Nothing to fix in a field people can't change. */
	const locked = computed(() => disabled || readonly);
	const error = computed(() =>
		scripted.value && !locked.value && !typing.value ? view.value.problem : "",
	);
	const describedBy = computed(() => joinIds(ariaDescribedby, `${id}-message`));

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		controller = new AbortController();
		const { signal } = controller;

		// These are in here, and not in the component, since Qwik makes a component's function async for a
		// listener, and the next key or the submit would come before it. They hold what the field says too,
		// since a framework can draw it later than the next key.
		const field = { text: "", typing: false };
		/** The number the page and the field last agreed on. One that comes back from the page isn't news. */
		let settled = firstValue;
		/** The number the page last heard of in a `commit`, or set. Until it's `settled`, a change is open. */
		let committed = firstValue;
		/** The rules the text is written by. */
		let written = rules.value;
		/** The changes the page hasn't answered yet. It can turn one down, or make another number of it. */
		let unanswered = 0;
		/** People pressed `Escape`, so a page that takes the field away now drops the change. */
		let escaping = false;

		/** Resolves once the page has taken a change, turned it down or made another number of it. */
		const answered = async () => {
			await nextTick();
			// A React page that answers from an effect of its own draws once more.
			await nextTick();
		};
		const read = () => fieldView({ value: value.value, text: field.text }, rules.value);
		/** Puts the error and the form's number in the page. */
		const apply = () => {
			const { problem, meant } = read();
			writeForm(el, locked.value ? "" : problem, plainText(meant));
		};
		const write = (next: string, isTyping: boolean) => {
			field.text = next;
			field.typing = isTyping;
			writeText(el, next);
			apply();
			text.value = next;
			typing.value = isTyping;
		};
		/** Shows the page's number, with its error at once. */
		const show = (next: number | null) => {
			// Another number for a change that's still open is what that change ends with, so a `commit` follows.
			if (committed === settled) committed = next;
			settled = next;
			write(textOf(next, rules.value), false);
		};
		/** Shows what the page holds, unless people are typing. Then it waits until they're done. */
		const follow = () => {
			const held = heldOf(value.value);
			if (held !== settled && !field.typing) show(held);
		};
		/** Takes what the field says as the value, live, so a total beside it can follow. */
		const take = () => {
			const { meant } = read();
			if (meant === settled) return;
			settled = meant;
			unanswered += 1;
			void answered().then(() => {
				unanswered -= 1;
				if (!signal.aborted && unanswered === 0) follow();
			});
			value.value = meant;
		};
		const tellCommit = () => {
			follow();
			if (field.typing || committed === settled) return;
			committed = settled;
			emit("commit", settled);
		};
		/**
		 * A change is over, so the page hears of the number it holds by now. When it has already answered,
		 * that's at once, so a page that takes the field away as people leave it still hears.
		 */
		const commit = () => {
			if (unanswered === 0 && !escaping) {
				tellCommit();
				return;
			}
			void answered().then(() => {
				if (!signal.aborted && el.isConnected) tellCommit();
			});
		};
		/** People left the field or pressed `Enter`. Text that's wrong stays as they wrote it. */
		const leave = () => {
			const { problem, number } = read();
			write(problem ? field.text : textOf(number, rules.value), false);
			take();
			commit();
		};

		// A page can take the field away with a change still open, and not every browser says that people
		// left it. A cancelled change is dropped.
		finish = () => {
			field.typing = false;
			if (!escaping) tellCommit();
		};

		label.value = nameOf(el);
		const hadFocus = hasFocus(el);
		scripted.value = true;
		if (early !== undefined && early !== plainText(firstValue)) {
			// It's the number people meant, and it goes by the same rules. Someone who's still in the field
			// commits it as they leave.
			write(early ? textOf(Number(early), rules.value) : "", hadFocus);
			take();
			if (!hadFocus) commit();
		} else {
			show(firstValue);
		}
		// The text input is in the page once the framework has drawn it.
		void nextTick().then(() => {
			if (signal.aborted) return;
			writeText(el, field.text);
			apply();
			if (hadFocus) focusControl(el);
		});
		connectNumberInput(el, signal);

		el.addEventListener(
			"input",
			(event) => {
				if (!isControl(el, event.target)) return;
				// An error that's already there stays until the text is right. A new one waits.
				const showed = !field.typing && read().problem !== "";
				escaping = false;
				hush(el);
				write(textIn(el), true);
				if (showed && read().problem) write(field.text, false);
				take();
			},
			{ signal },
		);
		el.addEventListener(
			"keydown",
			(event) => {
				escaping = event.key === "Escape";
			},
			{ signal },
		);
		el.addEventListener(ENTERED, leave, { signal });
		for (const type of ["change", "focusout"]) {
			el.addEventListener(
				type,
				(event) => {
					if (!isControl(el, event.target)) return;
					// Chrome fires both as a framework takes the field out of the page too, when Svelte lets no
					// state change. `finish` ends the change then.
					queueMicrotask(() => {
						if (!signal.aborted && el.isConnected) leave();
					});
				},
				{ signal },
			);
		}
		// The form was checked, so what stopped it shows.
		el.addEventListener("invalid", () => write(field.text, false), {
			signal,
			// It doesn't bubble.
			capture: true,
		});
		el.addEventListener(
			STEP,
			(event) => {
				const { direction, large } = (event as CustomEvent<StepDetail>).detail;
				if (locked.value) {
					event.preventDefault();
					return;
				}
				write(field.text, false);
				const { number } = read();
				const next = stepped(
					number,
					direction,
					large ? rules.value.largeStep : rules.value.step,
					rules.value,
				);
				// Text that isn't a number is still people's own, so a step shows its error and never throws it away.
				const isText = number === null && field.text.trim() !== "";
				// Also at a limit, so people know the press was heard.
				if (!isText) saySoon(el);
				if (isText || next === number) {
					event.preventDefault();
					return;
				}
				write(textOf(next, rules.value), false);
				take();
			},
			{ signal },
		);
		el.addEventListener(SETTLED, commit, { signal });
		el.addEventListener(
			RENAMED,
			() => {
				label.value = nameOf(el);
			},
			{ signal },
		);
		el.addEventListener(
			RESET,
			() => {
				const isNew = settled !== firstValue || heldOf(value.value) !== firstValue;
				settled = firstValue;
				committed = firstValue;
				write(textOf(firstValue, rules.value), false);
				if (!isNew) return;
				void nextTick().then(() => {
					if (!signal.aborted) follow();
				});
				value.value = firstValue;
			},
			{ signal },
		);
		el.addEventListener(
			CHANGED,
			() => {
				const before = written;
				written = rules.value;
				label.value = nameOf(el);
				if (heldOf(value.value) !== settled && !field.typing) {
					// Mid-answer, the page's number may still be the one from before.
					if (unanswered === 0) follow();
				} else if (keyOf(before) !== keyOf(written)) {
					write(rewritten({ value: settled, text: field.text }, before, written), field.typing);
					take();
				}
				apply();
			},
			{ signal },
		);
		if (isDev) {
			if (!label.value) {
				console.warn(
					"[INumberInput] has no name: give it a <label for>, or put it in a Field.",
					el,
				);
			}
			const given = { min, max, step, largeStep, decimals, grouping, locale, labels };
			for (const problem of numberInputProblems(value.value, given)) {
				console.warn(`[INumberInput] ${problem}`, el);
			}
		}
	});

	// The page set a number, a rule or a state, or the text input is there. After it's drawn, since the
	// hidden input and the text input come and go.
	watch(
		() => [
			heldOf(value.value),
			keyOf(rules.value),
			disabled,
			readonly,
			name,
			ariaLabel,
			scripted.value,
		],
		() => {
			if (element) tellChanged(element);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		finish?.();
		controller?.abort();
		if (element) disconnectNumberInput(element);
		element = undefined;
	});

	return (
		<div ref={root} data-size={size}>
			<div data-slot="field" class={classes?.field}>
				{scripted.value && steppers && !readonly ? (
					<button
						type="button"
						data-slot="decrease"
						tabindex="-1"
						disabled={disabled}
						aria-controls={id}
						aria-label={buttonName(rules.value.words.decrease, label.value)}
						aria-disabled={isAtEnd(view.value.number, -1, rules.value) ? "true" : undefined}
					>
						{slots.decreaseIcon?.() ?? (
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								aria-hidden="true"
							>
								<path d="M5 12h14" />
							</svg>
						)}
					</button>
				) : null}
				{slots.leading ? (
					<span data-slot="leading" class={classes?.leading} aria-hidden="true">
						{slots.leading?.()}
					</span>
				) : null}
				{scripted.value ? (
					<input
						class="input-field"
						data-slot="control"
						id={id}
						type="text"
						form={form}
						inputmode={keypadFor(rules.value)}
						autocomplete="off"
						v-model={text.value}
						placeholder={placeholder}
						required={required}
						disabled={disabled}
						readonly={readonly}
						aria-label={ariaLabel}
						aria-labelledby={ariaLabelledby}
						aria-describedby={describedBy.value}
						aria-invalid={ariaInvalid || error.value ? "true" : undefined}
					/>
				) : (
					<input
						class="input-field"
						data-slot="control"
						id={id}
						type="number"
						name={name}
						form={form}
						min={rules.value.min}
						max={rules.value.max}
						step={rules.value.step}
						autocomplete="off"
						v-model={text.value}
						placeholder={placeholder}
						required={required}
						disabled={disabled}
						readonly={readonly}
						aria-label={ariaLabel}
						aria-labelledby={ariaLabelledby}
						aria-describedby={describedBy.value}
						aria-invalid={ariaInvalid ? "true" : undefined}
					/>
				)}
				{slots.trailing ? (
					<span data-slot="trailing" class={classes?.trailing} aria-hidden="true">
						{slots.trailing?.()}
					</span>
				) : null}
				{scripted.value && steppers && !readonly ? (
					<button
						type="button"
						data-slot="increase"
						tabindex="-1"
						disabled={disabled}
						aria-controls={id}
						aria-label={buttonName(rules.value.words.increase, label.value)}
						aria-disabled={isAtEnd(view.value.number, 1, rules.value) ? "true" : undefined}
					>
						{slots.increaseIcon?.() ?? (
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								aria-hidden="true"
							>
								<path d="M12 5v14M5 12h14" />
							</svg>
						)}
					</button>
				) : null}
				{/* What the form sends. A disabled field sends nothing, as a native one does. */}
				{scripted.value && name && !disabled ? (
					<input
						type="hidden"
						data-slot="value"
						name={name}
						form={form}
						value={plainText(view.value.meant)}
					/>
				) : null}
			</div>
			{/* It isn't a live region. People hear it with the field it describes, and it never talks over the next one. */}
			<p data-slot="message" id={`${id}-message`} lang={locale}>
				{error.value}
			</p>
		</div>
	);
}
