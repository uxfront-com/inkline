// A harness parent. It renders one Time Picker in a form, bound to a `value` that starts at `start`, and
// buttons of the page's own that change what it's given. `scenario` puts it somewhere else:
//
// - `default`: the styled one, named by a label.
// - `headless`: the headless one.
// - `field`: in a Field.
// - `custom`: with a class, a test id, a title and an icon of its own.
// - `unbound`: with nothing bound.
// - `outside`: outside its form.
// - `two`: two of them, `time` and `end`.
// - `wrong`: with no name, and whatever times it's given.
//
// `#late` changes the props whose names start with `late`, and `#lock` turns the prop `lock` names on, then
// off. `#values` lists each change it reports, in order.
import { ref, watch } from "@uxfront/unframework";

import IField from "../../../src/components/field/styled/IField.uf.tsx";
import ITimePickerBase from "../../../src/components/time-picker/headless/ITimePickerBase.uf.tsx";
import ITimePicker from "../../../src/components/time-picker/styled/ITimePicker.uf.tsx";
import type {
	TimePickerLabels,
	UnavailableTimes,
} from "../../../src/components/time-picker/types.ts";

export interface TimePickerCaseProps {
	scenario?: "default" | "headless" | "field" | "custom" | "unbound" | "outside" | "two" | "wrong";
	start?: string;
	min?: string;
	max?: string;
	unavailable?: Array<UnavailableTimes>;
	interval?: number;
	openAt?: string;
	locale?: string;
	required?: boolean;
	readonly?: boolean;
	disabled?: boolean;
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	labels?: Partial<TimePickerLabels>;
	describedby?: string;
	error?: string;
	dir?: "ltr" | "rtl";
	lock?: "readonly" | "disabled";
	lateMax?: string;
	lateLocale?: string;
	lateUnavailable?: Array<UnavailableTimes>;
}

export default function TimePickerCase({
	scenario = "default",
	start = "",
	min,
	max,
	unavailable,
	interval,
	openAt,
	locale = "en-US",
	required = false,
	readonly = false,
	disabled = false,
	size,
	labels,
	describedby,
	error,
	dir = "ltr",
	lock,
	lateMax,
	lateLocale,
	lateUnavailable,
}: TimePickerCaseProps) {
	const value = ref(start);
	const end = ref("");
	const values = ref<Array<string>>([]);
	const last = ref(max);
	const language = ref(locale);
	const taken = ref(unavailable);
	const isLocked = ref(false);
	watch(
		() => value.value,
		(next) => {
			values.value = [...values.value, next || "none"];
		},
	);

	return (
		<div dir={dir}>
			<form id="form">
				{scenario === "default" ? (
					<>
						<label for="time">Pickup time</label>
						<p id="hint">We open at nine.</p>
						<ITimePicker
							id="time"
							name="time"
							min={min}
							max={last.value}
							unavailable={taken.value}
							interval={interval}
							openAt={openAt}
							locale={language.value}
							required={required}
							readonly={readonly || (lock === "readonly" && isLocked.value)}
							disabled={disabled || (lock === "disabled" && isLocked.value)}
							size={size}
							ariaDescribedby={describedby}
							labels={labels}
							v-model:value={value.value}
						/>
					</>
				) : null}
				{scenario === "headless" ? (
					<ITimePickerBase
						id="time"
						name="time"
						min={min}
						max={last.value}
						unavailable={taken.value}
						interval={interval}
						openAt={openAt}
						locale={language.value}
						size={size}
						ariaLabel="Pickup time"
						labels={labels}
						v-model:value={value.value}
					/>
				) : null}
				{scenario === "field" ? (
					<IField
						id="time"
						label="Pickup time"
						hint="We open at nine."
						error={error}
						required={required}
					>
						{{
							default: (control) => (
								<ITimePicker
									id={control.id}
									name="time"
									required={control.required}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									v-model:value={value.value}
								/>
							),
						}}
					</IField>
				) : null}
				{scenario === "custom" ? (
					<ITimePicker id="time" ariaLabel="Pickup time" class="mine" title="Hi" data-testid="root">
						{{ icon: () => <i class="own" aria-hidden="true" /> }}
					</ITimePicker>
				) : null}
				{scenario === "unbound" ? (
					<ITimePicker id="time" name="time" ariaLabel="Pickup time" />
				) : null}
				{scenario === "two" ? (
					<>
						<ITimePickerBase
							id="time"
							name="time"
							ariaLabel="Start time"
							v-model:value={value.value}
						/>
						<ITimePickerBase id="end" name="end" ariaLabel="End time" v-model:value={end.value} />
					</>
				) : null}
				<button type="submit" id="send">
					Send
				</button>
			</form>
			{scenario === "outside" ? (
				<ITimePicker
					id="time"
					name="time"
					form="form"
					ariaLabel="Pickup time"
					v-model:value={value.value}
				/>
			) : null}
			{scenario === "wrong" ? (
				<ITimePicker
					id="time"
					min={min}
					max={max}
					unavailable={unavailable}
					interval={interval}
					openAt={openAt}
					v-model:value={value.value}
				/>
			) : null}
			<form id="other" />
			<button
				type="button"
				id="preset"
				onClick={() => {
					value.value = "14:00";
				}}
			>
				Preset
			</button>
			<button
				type="button"
				id="late"
				onClick={() => {
					last.value = lateMax ?? last.value;
					language.value = lateLocale ?? language.value;
					taken.value = lateUnavailable ?? taken.value;
				}}
			>
				Late
			</button>
			<button
				type="button"
				id="lock"
				onClick={() => {
					isLocked.value = !isLocked.value;
				}}
			>
				Lock
			</button>
			<output id="value">{value.value || "none"}</output>
			<output id="values">{values.value.join(" ")}</output>
		</div>
	);
}
