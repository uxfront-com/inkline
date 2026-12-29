// A harness parent. It renders one Number Input in a form, bound to a `value` that starts at `start`,
// and buttons of the page's own that change what it's given. `scenario` puts it somewhere else:
//
// - `default`: the styled one, named by a label.
// - `headless`: the headless one.
// - `field`: in a Field.
// - `custom`: with a class, a test id, a title, icons and words of its own.
// - `unbound`: with nothing bound.
// - `outside`: outside its form.
// - `beside`: under an Input of the same size, `#beside`.
// - `editor`: an inline editor, which a press on `#outside` closes.
// - `wrong`: with no name, and with props that can't work.
//
// `#late` changes the props whose names start with `late`. `#commits` lists each `commit`, in order.
import { ref, watch } from "@uxfront/unframework";

import IField from "../../../src/components/field/styled/IField.uf.tsx";
import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import INumberInputBase from "../../../src/components/number-input/headless/INumberInputBase.uf.tsx";
import INumberInput from "../../../src/components/number-input/styled/INumberInput.uf.tsx";
import type { NumberInputLabels } from "../../../src/components/number-input/types.ts";

export interface NumberInputCaseProps {
	scenario?:
		| "default"
		| "headless"
		| "field"
		| "custom"
		| "unbound"
		| "outside"
		| "beside"
		| "editor"
		| "wrong";
	start?: number | null;
	min?: number;
	max?: number;
	step?: number;
	largeStep?: number;
	decimals?: number;
	grouping?: boolean;
	steppers?: boolean;
	locale?: string;
	readonly?: boolean;
	disabled?: boolean;
	required?: boolean;
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	labels?: Partial<NumberInputLabels>;
	describedby?: string;
	error?: string;
	unit?: string;
	dir?: "ltr" | "rtl";
	/** The page never holds a number over this. */
	cap?: number;
	/** A number the page turns down, by putting back the one before. */
	refused?: number;
	lateLocale?: string;
	lateMax?: number;
	lateLabel?: string;
	lateReadonly?: boolean;
	lateDisabled?: boolean;
}

const show = (value: number | null) => (value === null ? "null" : `${typeof value}:${value}`);

export default function NumberInputCase({
	scenario = "default",
	start = null,
	min,
	max,
	step,
	largeStep,
	decimals,
	grouping = true,
	steppers = true,
	locale = "en-US",
	readonly = false,
	disabled = false,
	required = false,
	size,
	labels,
	describedby,
	error,
	unit,
	dir = "ltr",
	cap,
	refused,
	lateLocale,
	lateMax,
	lateLabel,
	lateReadonly,
	lateDisabled,
}: NumberInputCaseProps) {
	const value = ref<number | null>(start);
	const commits = ref<Array<string>>([]);
	const language = ref(locale);
	const most = ref(max);
	const label = ref("Quantity");
	const isReadonly = ref(readonly);
	const isDisabled = ref(disabled);
	const isEditing = ref(true);
	watch(
		() => value.value,
		(next, before) => {
			if (cap !== undefined && next !== null && next > cap) {
				value.value = cap;
			}
			if (refused !== undefined && next === refused) {
				value.value = before;
			}
		},
	);

	return (
		<div dir={dir}>
			<form id="form">
				{scenario === "default" ? (
					<>
						<label for="amount">{label.value}</label>
						<INumberInput
							id="amount"
							name="amount"
							min={min}
							max={most.value}
							step={step}
							largeStep={largeStep}
							decimals={decimals}
							grouping={grouping}
							steppers={steppers}
							locale={language.value}
							readonly={isReadonly.value}
							disabled={isDisabled.value}
							required={required}
							size={size}
							labels={labels}
							ariaDescribedby={describedby}
							v-model:value={value.value}
							onCommit={(next: number | null) => {
								commits.value = [...commits.value, show(next)];
							}}
						>
							{{ trailing: () => <span>{unit}</span> }}
						</INumberInput>
					</>
				) : null}
				{scenario === "headless" ? (
					<INumberInputBase
						id="amount"
						name="amount"
						min={min}
						max={most.value}
						step={step}
						locale={language.value}
						ariaLabel="Quantity"
						labels={labels}
						v-model:value={value.value}
						onCommit={(next: number | null) => {
							commits.value = [...commits.value, show(next)];
						}}
					/>
				) : null}
				{scenario === "field" ? (
					<IField
						id="amount"
						label="Quantity"
						hint="From 1 to 8."
						error={error}
						required={required}
					>
						{{
							default: (control) => (
								<INumberInput
									id={control.id}
									name="amount"
									required={control.required}
									min={min}
									max={max}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									v-model:value={value.value}
								/>
							),
						}}
					</IField>
				) : null}
				{scenario === "custom" ? (
					<INumberInput
						id="amount"
						ariaLabel="Quantity"
						class="mine"
						title="Hi"
						data-testid="root"
						labels={{ increase: "One more {name}" }}
					>
						{{
							leading: () => <b>$</b>,
							decreaseIcon: () => <i class="less" aria-hidden="true" />,
							increaseIcon: () => <i class="more" aria-hidden="true" />,
						}}
					</INumberInput>
				) : null}
				{scenario === "unbound" ? (
					<INumberInput id="amount" name="amount" ariaLabel="Quantity" />
				) : null}
				<button type="submit" id="send">
					Send
				</button>
			</form>
			{scenario === "outside" ? (
				<INumberInput
					id="amount"
					name="amount"
					form="form"
					ariaLabel="Quantity"
					v-model:value={value.value}
				/>
			) : null}
			{scenario === "beside" ? (
				<div>
					<IInput id="beside" size={size} ariaLabel="Name" />
					<INumberInput id="amount" name="amount" size={size} ariaLabel="Quantity" />
				</div>
			) : null}
			{scenario === "wrong" ? (
				<INumberInput
					id="amount"
					min={min}
					max={max}
					step={step}
					decimals={decimals}
					v-model:value={value.value}
				/>
			) : null}
			{scenario === "editor" && isEditing.value ? (
				<INumberInput
					id="amount"
					ariaLabel="Quantity"
					max={max}
					v-model:value={value.value}
					onCommit={(next: number | null) => {
						commits.value = [...commits.value, show(next)];
					}}
				/>
			) : null}
			<button
				type="button"
				id="outside"
				onPointerdown={() => {
					isEditing.value = false;
				}}
			>
				Outside
			</button>
			<form id="other" />
			<button
				type="button"
				id="preset"
				onClick={() => {
					value.value = 42;
				}}
			>
				Preset
			</button>
			<button
				type="button"
				id="late"
				onClick={() => {
					language.value = lateLocale ?? language.value;
					most.value = lateMax ?? most.value;
					label.value = lateLabel ?? label.value;
					isReadonly.value = lateReadonly ?? isReadonly.value;
					isDisabled.value = lateDisabled ?? isDisabled.value;
				}}
			>
				Late
			</button>
			<output id="value">{show(value.value)}</output>
			<output id="commits">{commits.value.join(" ")}</output>
		</div>
	);
}
