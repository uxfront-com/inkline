import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import type { DateRange } from "../../calendar/types.ts";
import IField from "../../field/styled/IField.uf.tsx";
import IDatePicker from "../styled/IDatePicker.uf.tsx";

// Room below the last field, so its calendar opens whole in a frame as tall as the example.
/**
 * The three variants, then the two colors that stay the same in both themes. `variant` and `color` style the
 * field, as they do an Input's, and the calendar keeps the theme's own colors.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerVariants() {
	const date = ref<string | DateRange>("2026-12-31");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<IField id="variant-default" label="Delivery date, default">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="default"
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-soft" label="Delivery date, soft">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="soft"
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-ghost" label="Delivery date, ghost">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="ghost"
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
			<IField id="color-light" label="Delivery date, light">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="light"
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
			<IField id="color-dark" label="Delivery date, dark">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="dark"
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
