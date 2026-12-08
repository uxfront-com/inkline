import { defineModel, isDev, onMounted, useTemplateRef, watch } from "@uxfront/unframework";

import { remaining } from "../count.ts";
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
// set to the height of its text after each change, up to `maxRows` lines, which it mirrors as
// `data-max-rows` for the styles too.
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

	function grow() {
		const el = control.value;
		if (!autoGrow || !el || CSS.supports("field-sizing", "content")) return;
		const line = Number.parseFloat(getComputedStyle(el).lineHeight);
		el.style.height = "auto";
		const height =
			maxRows === undefined ? el.scrollHeight : Math.min(el.scrollHeight, maxRows * line);
		el.style.height = `${height}px`;
	}

	watch(
		() => value.value,
		() => grow(),
		{ flush: "post" },
	);

	onMounted(() => {
		grow();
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
			aria-invalid={
				ariaInvalid || (limit !== undefined && remaining(value.value, limit) < 0)
					? "true"
					: undefined
			}
			data-max-rows={autoGrow ? maxRows : undefined}
		/>
	);
}
