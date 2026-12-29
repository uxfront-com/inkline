import {
	computed,
	defineModel,
	isDev,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";

import type { TextareaControlBaseProps } from "../types.ts";

// The native `<textarea>`. `value` is a model, so a parent can bind it, and an unbound textarea keeps
// what people type, which its form sends under its `name`.
//
// With a `limit`, it counts its text in code points, and is invalid over it, whatever `ariaInvalid` says. It never sets `maxlength`, so nothing
// people paste is cut off. Its `aria-describedby` adds the count's id, its own id followed by
// `-count`, after the one it's given. All of it is worked out in render, so a server render, and
// Astro's, which runs no client code, shows it too.
//
// With `autoGrow`, browsers with `field-sizing: content` grow it from the styles. In the others, it's
// set to the height of its text after each change, up to the height of `maxRows` rows. It doesn't
// mirror `maxRows`: the styled Textarea mirrors it on its root, as `data-max-rows`, for the styles.
//
// A form reset puts the textarea's default value back without an `input` event, so no model hears
// it. So a reset puts back the text it was mounted with, and fires `input`, which every target's
// model listens for, so the count and `aria-invalid` follow. A reset the page cancels keeps the text.
//
// In development, it warns once it's mounted when nothing names it, no label with text, no
// `aria-label` and no `aria-labelledby`, and when it has a `limit` but no `id`, so no count can
// describe it.
export default function ITextareaControlBase({
	id,
	name,
	placeholder,
	disabled = false,
	readonly = false,
	required = false,
	autocomplete,
	rows = 3,
	autoGrow = false,
	maxRows,
	limit,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
}: TextareaControlBaseProps) {
	const value = defineModel<string>("value", { default: "" });
	const control = useTemplateRef<HTMLTextAreaElement>();
	// Code points rather than UTF-16 code units, which is how many databases count a length limit,
	// like PostgreSQL's `varchar(n)`.
	const over = computed(() => limit !== undefined && Array.from(value.value).length > limit);
	const listening = ref<AbortController | null>(null);

	function grow() {
		const el = control.value;
		if (!autoGrow || !el || CSS.supports("field-sizing", "content")) return;
		el.style.height = "auto";
		const content = el.scrollHeight;
		const cap = maxRows;
		if (cap === undefined) {
			el.style.height = `${content}px`;
			return;
		}
		// With `maxRows` rows and no height of its own, it's as tall as it may grow.
		el.rows = cap;
		const most = el.clientHeight;
		el.rows = rows;
		el.style.height = `${Math.min(content, most)}px`;
	}

	watch(
		() => value.value,
		() => grow(),
		{ flush: "post" },
	);

	onMounted(() => {
		grow();
		const field = control.value;
		if (field) {
			const first = value.value;
			const resets = new AbortController();
			// On the window, as the reset's capture starts, so it runs before any target's own
			// listener, like Svelte's on the document.
			window.addEventListener(
				"reset",
				(event) => {
					if (event.target !== field.form) return;
					// The form resets its fields after this event, to their default value. For as long
					// as the reset takes, that's the text it holds, so neither the reset nor a target
					// that reads it, like Svelte, changes the text before the page can cancel it.
					const previous = field.defaultValue;
					field.defaultValue = field.value;
					// After the reset, and after the timeout Svelte sets while the event is sent, in
					// which it reads the default value. The second timeout always ends after Svelte's.
					setTimeout(() =>
						setTimeout(() => {
							field.defaultValue = previous;
							// A cancelled reset leaves the text as it was.
							if (event.defaultPrevented) return;
							// Through the prototype's setter, so a target that tracks the value it set
							// itself, like React, sees the change.
							Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set?.call(
								field,
								first,
							);
							field.dispatchEvent(new Event("input", { bubbles: true }));
						}),
					);
				},
				{ capture: true, signal: resets.signal },
			);
			listening.value = resets;
		}
		if (isDev) {
			const el = control.value;
			const named =
				Array.from(el?.labels ?? []).some((label) => label.textContent?.trim()) ||
				el?.hasAttribute("aria-label") ||
				el?.hasAttribute("aria-labelledby");
			if (el && !named) {
				console.warn(
					"[ITextarea] has no accessible name: give it a <label for>, or an `ariaLabel`.",
					el,
				);
			}
			if (el && limit !== undefined && !el.id) {
				console.warn(
					"[ITextarea] has a limit but no id: give it one, so its count can describe it.",
					el,
				);
			}
		}
	});

	onUnmounted(() => listening.value?.abort());

	return (
		<textarea
			ref={control}
			data-slot="control"
			id={id}
			name={name}
			rows={rows}
			v-model={value.value}
			placeholder={placeholder}
			disabled={disabled}
			readonly={readonly}
			required={required}
			autocomplete={autocomplete}
			aria-label={ariaLabel}
			aria-describedby={
				[ariaDescribedby, limit !== undefined && id ? `${id}-count` : undefined]
					.filter(Boolean)
					.join(" ") || undefined
			}
			aria-invalid={ariaInvalid || over.value ? "true" : undefined}
		/>
	);
}
