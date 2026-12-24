// A harness parent. It renders one Date Picker in a form, bound to a `value` that starts at `start` or
// `startRange`, and buttons of the page's own that change what it's given. `scenario` puts it somewhere
// else:
//
// - `default`: the styled one, named by a label.
// - `headless`: the headless one.
// - `field`: in a Field.
// - `custom`: with a class, a test id, a title and an icon of its own.
// - `unbound`: with nothing bound.
// - `outside`: outside its form.
// - `wrong`: with no name, and a date and a value that can't be read.
//
// `#late` changes the props whose names start with `late`. `#values` lists each change it reports, in order.
import { ref, watch } from "@uxfront/unframework";

import type { DateRange, UnavailableDates } from "../../../src/components/calendar/types.ts";
import IDatePickerBase from "../../../src/components/date-picker/headless/IDatePickerBase.uf.tsx";
import IDatePicker from "../../../src/components/date-picker/styled/IDatePicker.uf.tsx";
import type { DatePickerLabels } from "../../../src/components/date-picker/types.ts";
import IField from "../../../src/components/field/styled/IField.uf.tsx";

export interface DatePickerCaseProps {
	scenario?: "default" | "headless" | "field" | "custom" | "unbound" | "outside" | "wrong";
	range?: boolean;
	start?: string;
	startRange?: DateRange;
	min?: string;
	max?: string;
	unavailable?: Array<UnavailableDates>;
	acrossUnavailable?: boolean;
	locale?: string;
	months?: 1 | 2;
	required?: boolean;
	readonly?: boolean;
	disabled?: boolean;
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	labels?: Partial<DatePickerLabels>;
	describedby?: string;
	error?: string;
	dir?: "ltr" | "rtl";
	lateMax?: string;
	lateLocale?: string;
	lateAcross?: boolean;
	lateReadonly?: boolean;
	lateDisabled?: boolean;
}

const TODAY = "2026-12-23";

const show = (value: string | DateRange) =>
	typeof value === "string" ? value || "none" : `${value.start}/${value.end}`;

/** The range with another start, as a page that changes one end passes it. */
const moved = (value: string | DateRange): string | DateRange =>
	typeof value === "string" ? value : { start: "2026-12-20", end: value.end };

export default function DatePickerCase({
	scenario = "default",
	range = false,
	start = "",
	startRange,
	min,
	max,
	unavailable,
	acrossUnavailable = false,
	locale = "en-US",
	months,
	required = false,
	readonly = false,
	disabled = false,
	size,
	labels,
	describedby,
	error,
	dir = "ltr",
	lateMax,
	lateLocale,
	lateAcross,
	lateReadonly,
	lateDisabled,
}: DatePickerCaseProps) {
	const value = ref<string | DateRange>(startRange ?? start);
	const values = ref<Array<string>>([]);
	const last = ref(max);
	const language = ref(locale);
	const across = ref(acrossUnavailable);
	const isReadonly = ref(readonly);
	const isDisabled = ref(disabled);
	watch(
		() => value.value,
		(next) => {
			values.value = [...values.value, show(next)];
		},
	);

	return (
		<div dir={dir}>
			<form id="form">
				{scenario === "default" ? (
					<>
						<label id="date-label" for={range ? undefined : "date"}>
							Delivery date
						</label>
						<IDatePicker
							id="date"
							name="date"
							range={range}
							min={min}
							max={last.value}
							unavailable={unavailable}
							acrossUnavailable={across.value}
							today={TODAY}
							locale={language.value}
							months={months}
							required={required}
							readonly={isReadonly.value}
							disabled={isDisabled.value}
							size={size}
							ariaLabelledby={range ? "date-label" : undefined}
							ariaDescribedby={describedby}
							labels={labels}
							v-model:value={value.value}
						/>
					</>
				) : null}
				{scenario === "headless" ? (
					<IDatePickerBase
						id="date"
						name="date"
						range={range}
						min={min}
						max={last.value}
						unavailable={unavailable}
						today={TODAY}
						locale={language.value}
						ariaLabel="Delivery date"
						v-model:value={value.value}
					/>
				) : null}
				{scenario === "field" ? (
					<IField
						id="date"
						label="Delivery date"
						hint="We deliver by noon."
						error={error}
						required={required}
					>
						{{
							default: (control) => (
								<IDatePicker
									id={control.id}
									name="date"
									required={control.required}
									today={TODAY}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									v-model:value={value.value}
								/>
							),
						}}
					</IField>
				) : null}
				{scenario === "custom" ? (
					<IDatePicker
						id="date"
						ariaLabel="Delivery date"
						today={TODAY}
						class="mine"
						title="Hi"
						data-testid="root"
					>
						{{ icon: () => <i class="own" aria-hidden="true" /> }}
					</IDatePicker>
				) : null}
				{scenario === "unbound" ? (
					<IDatePicker id="date" name="date" ariaLabel="Delivery date" today={TODAY} />
				) : null}
				<button type="submit" id="send">
					Send
				</button>
			</form>
			{scenario === "outside" ? (
				<IDatePicker
					id="date"
					name="date"
					form="form"
					range={range}
					ariaLabel="Delivery date"
					today={TODAY}
					v-model:value={value.value}
				/>
			) : null}
			{scenario === "wrong" ? (
				<IDatePicker
					id="date"
					range={range}
					min={min}
					max={max}
					today={TODAY}
					v-model:value={value.value}
				/>
			) : null}
			<form id="other" />
			<button
				type="button"
				id="preset"
				onClick={() => {
					value.value = range ? { start: "2027-01-04", end: "2027-01-08" } : "2027-01-02";
				}}
			>
				Preset
			</button>
			<button
				type="button"
				id="move"
				onClick={() => {
					value.value = moved(value.value);
				}}
			>
				Another start
			</button>
			<button
				type="button"
				id="late"
				onClick={() => {
					last.value = lateMax ?? last.value;
					language.value = lateLocale ?? language.value;
					across.value = lateAcross ?? across.value;
					isReadonly.value = lateReadonly ?? isReadonly.value;
					isDisabled.value = lateDisabled ?? isDisabled.value;
				}}
			>
				Late
			</button>
			<output id="value">{show(value.value)}</output>
			<output id="values">{values.value.join(" ")}</output>
		</div>
	);
}
