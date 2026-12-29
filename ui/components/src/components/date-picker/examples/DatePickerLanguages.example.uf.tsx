import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import type { DateRange } from "../../calendar/types.ts";
import IField from "../../field/styled/IField.uf.tsx";
import IDatePicker from "../styled/IDatePicker.uf.tsx";
import { german, persian } from "./labels";

// Room below the last field, so its calendar opens whole in a frame as tall as the example.
/**
 * One date in British English, in German and in Persian, which has months of its own. `locale` sets the
 * order people type it in, the digits and the names, and `labels` the Date Picker's words. The page's `dir`
 * mirrors it.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerLanguages() {
	const date = ref<string | DateRange>("2026-12-23");

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem] _padding-bottom:[24rem]">
			<div lang="en-GB" dir="ltr">
				<IField id="date-gb" label="Delivery date">
					{{
						default: (control) => (
							<IDatePicker
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								locale="en-GB"
								today="2026-12-21"
								v-model:value={date.value}
							/>
						),
					}}
				</IField>
			</div>
			<div lang="de-DE" dir="ltr">
				<IField id="date-de" label="Liefertermin">
					{{
						default: (control) => (
							<IDatePicker
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								locale="de-DE"
								labels={german}
								today="2026-12-21"
								v-model:value={date.value}
							/>
						),
					}}
				</IField>
			</div>
			<div lang="fa-IR" dir="rtl">
				<IField id="date-fa" label="تاریخ تحویل">
					{{
						default: (control) => (
							<IDatePicker
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								locale="fa-IR"
								labels={persian}
								today="2026-12-21"
								v-model:value={date.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
