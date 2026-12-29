import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import type { DateRange } from "../../calendar/types.ts";
import IField from "../../field/styled/IField.uf.tsx";
import IDatePicker from "../styled/IDatePicker.uf.tsx";

// Room below the last field, so its calendar opens whole in a frame as tall as the example.
/**
 * The same date in the five sizes, which it takes from its Field. The calendar follows, at the size
 * nearest to the field's.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerSizes() {
	const date = ref<string | DateRange>("2026-12-31");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<IField id="delivery-xs" label="Delivery date, xs" size="xs">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
			<IField id="delivery-sm" label="Delivery date, sm" size="sm">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
			<IField id="delivery-md" label="Delivery date, md" size="md">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
			<IField id="delivery-lg" label="Delivery date, lg" size="lg">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
			<IField id="delivery-xl" label="Delivery date, xl" size="xl">
				{{
					default: (control) => (
						<IDatePicker
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							today="2026-12-21"
							v-model:value={date.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
