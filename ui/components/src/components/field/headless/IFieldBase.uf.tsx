import { defineSlots, isDev, onMounted, useTemplateRef } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { FieldBaseProps, FieldControlProps } from "../types.ts";

// The Field: one form control with its label, hint and error, tied to it for assistive technologies.
// It renders a root `<div>` that mirrors `size` and `control` as `data-size` and `data-control`, and
// calls its default slot with the props to put on the control, which the consumer spreads or binds
// onto it. So none of the controls needs to know about the Field: each takes them as the props it
// already has.
//
// The parts' order follows `control`: label, hint, control, error for a text control; label,
// control, hint, error for a Switch; control, hint, error for a Checkbox and a Checkbox Group, which
// name themselves and get no label. A Radio Group renders its own legend, hint and error, so the
// Field hands it `hint` and `error` and renders only its root around it.
//
// The label's, hint's and error's ids come from `id`, so the markup is the same on the server, on the
// client and in every snapshot. A control the label can't point at, like a Slider's range, is named by
// the label's `id`, `<id>-label`. The error is only in the page while it's set, and isn't a live
// region: people hear it when they reach the control. `ariaDescribedby` and `ariaInvalid` are worked
// out in the template, so a late `hint` or `error` always reaches the control on every target.
//
// In development, it warns once it's mounted when it has no `id`, a `label` its control doesn't
// take, a native checkbox or radio that isn't an Inkline control, or other than one control.
export default function IFieldBase({
	id,
	label,
	hint,
	error,
	required = false,
	disabled = false,
	size,
	control = "text",
}: FieldBaseProps) {
	const slots = defineSlots<{ default?(control: FieldControlProps): Element }>();
	const root = useTemplateRef<HTMLDivElement>();

	onMounted(() => {
		if (isDev) {
			const el = root.value;
			if (!el) return;
			if (!id?.trim()) {
				console.warn(
					"[IField] has no id: give it one, so its label, hint and error can point at its control.",
					el,
				);
			}
			if (label && control !== "text" && control !== "switch") {
				console.warn(
					`[IField] has a label, but its ${control} control names itself: put the text in its label or legend instead.`,
					el,
				);
			}
			// An Inkline control marks its native input as one of its parts.
			if (el.querySelector('input:is([type="checkbox"], [type="radio"]):not([data-slot])')) {
				console.warn(
					"[IField] has a native checkbox or radio: use a Checkbox, or a Radio Group, which name themselves.",
					el,
				);
			}
			const controls = Array.from(el.children).filter(
				(child) => !["label", "hint", "error"].includes(child.getAttribute("data-slot") ?? ""),
			);
			if (controls.length !== 1) {
				console.warn(
					`[IField] needs exactly one control, and has ${controls.length}: give each control a Field of its own.`,
					el,
				);
			}
		}
	});

	return (
		<div ref={root} data-control={control} data-size={size}>
			{label && (control === "text" || control === "switch") ? (
				<label data-slot="label" id={id ? `${id}-label` : undefined} for={id}>
					{label}
				</label>
			) : null}
			{hint && control === "text" ? (
				<p data-slot="hint" id={`${id}-hint`}>
					{hint}
				</p>
			) : null}
			{slots.default?.({
				id,
				ariaDescribedby:
					control === "radio-group"
						? undefined
						: `${hint ? `${id}-hint ` : ""}${error ? `${id}-error` : ""}`.trim() || undefined,
				ariaInvalid: control !== "radio-group" && error ? true : undefined,
				required: control !== "checkbox-group" && required ? true : undefined,
				disabled: disabled ? true : undefined,
				size,
				hint: control === "radio-group" ? hint : undefined,
				error: control === "radio-group" ? error : undefined,
			})}
			{hint && control !== "text" && control !== "radio-group" ? (
				<p data-slot="hint" id={`${id}-hint`}>
					{hint}
				</p>
			) : null}
			{error && control !== "radio-group" ? (
				<p data-slot="error" id={`${id}-error`}>
					{error}
				</p>
			) : null}
		</div>
	);
}
