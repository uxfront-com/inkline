// A harness parent. It renders one Color Picker in a form, bound to a `value` that starts at `start`, and
// buttons of the page's own that change what it's given. `scenario` puts it somewhere else:
//
// - `default`: the styled one, named by a label.
// - `headless`: the headless one.
// - `field`: in a Field.
// - `custom`: with a class, a test id, a title and an icon of its own.
// - `unbound`: with nothing bound.
// - `outside`: outside its form, and inside another.
// - `nameless`: with nothing that names it.
//
// `#late` changes the props whose names start with `late`. `#values` lists each change the page hears of,
// in order, and `#commits` each `commit`.
import { ref, watch } from "@uxfront/unframework";

import IColorPickerBase from "../../../src/components/color-picker/headless/IColorPickerBase.uf.tsx";
import IColorPicker from "../../../src/components/color-picker/styled/IColorPicker.uf.tsx";
import type { ColorPickerLabels, ColorSwatch } from "../../../src/components/color-picker/types.ts";
import IField from "../../../src/components/field/styled/IField.uf.tsx";

export interface ColorPickerCaseProps {
	scenario?: "default" | "headless" | "field" | "custom" | "unbound" | "outside" | "nameless";
	start?: string;
	alpha?: boolean;
	inline?: boolean;
	swatches?: Array<ColorSwatch>;
	eyedropper?: boolean;
	locale?: string;
	labels?: Partial<ColorPickerLabels>;
	required?: boolean;
	readonly?: boolean;
	disabled?: boolean;
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	describedby?: string;
	error?: string;
	dir?: "ltr" | "rtl";
	/** A color the page turns down, by putting back the one before. */
	refused?: string;
	/** Disables the fieldset around it, and not the Color Picker itself. */
	fieldset?: boolean;
	lateAlpha?: boolean;
	lateReadonly?: boolean;
}

export default function ColorPickerCase({
	scenario = "default",
	start = "",
	alpha = false,
	inline = false,
	swatches = [],
	eyedropper = true,
	locale = "en-US",
	labels,
	required = false,
	readonly = false,
	disabled = false,
	size,
	describedby,
	error,
	dir = "ltr",
	refused,
	fieldset = false,
	lateAlpha,
	lateReadonly,
}: ColorPickerCaseProps) {
	const value = ref(start);
	const values = ref<Array<string>>([]);
	const commits = ref<Array<string>>([]);
	const hasAlpha = ref(alpha);
	const isReadonly = ref(readonly);
	watch(
		() => value.value,
		(next, before) => {
			values.value = [...values.value, next || "none"];
			if (next === refused) {
				value.value = before;
			}
		},
	);

	return (
		<div dir={dir}>
			<form id="form">
				<fieldset disabled={fieldset}>
					{scenario === "default" ? (
						<>
							<label for="color">Brand color</label>
							<IColorPicker
								id="color"
								name="color"
								alpha={hasAlpha.value}
								inline={inline}
								swatches={swatches}
								eyedropper={eyedropper}
								locale={locale}
								labels={labels}
								required={required}
								readonly={isReadonly.value}
								disabled={disabled}
								size={size}
								ariaDescribedby={describedby}
								v-model:value={value.value}
								onCommit={(next: string) => {
									commits.value = [...commits.value, next || "none"];
								}}
							/>
						</>
					) : null}
					{scenario === "headless" ? (
						<IColorPickerBase
							id="color"
							name="color"
							alpha={hasAlpha.value}
							inline={inline}
							swatches={swatches}
							eyedropper={eyedropper}
							locale={locale}
							labels={labels}
							readonly={isReadonly.value}
							disabled={disabled}
							ariaLabel="Brand color"
							v-model:value={value.value}
							onCommit={(next: string) => {
								commits.value = [...commits.value, next || "none"];
							}}
						/>
					) : null}
					{scenario === "field" ? (
						<IField
							id="color"
							label="Brand color"
							hint="Used on buttons."
							error={error}
							required={required}
						>
							{{
								default: (control) => (
									<IColorPicker
										id={control.id}
										name="color"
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
						<IColorPicker
							id="color"
							inline={inline}
							ariaLabel="Brand color"
							class="mine"
							title="Hi"
							data-testid="root"
							v-model:value={value.value}
						>
							{{ icon: () => <i class="own" aria-hidden="true" /> }}
						</IColorPicker>
					) : null}
					{scenario === "unbound" ? (
						<IColorPicker id="color" name="color" ariaLabel="Brand color" />
					) : null}
				</fieldset>
				<button type="submit" id="send">
					Send
				</button>
			</form>
			<form id="other">
				{scenario === "outside" ? (
					<IColorPicker
						id="color"
						name="color"
						form="form"
						inline={inline}
						ariaLabel="Brand color"
						v-model:value={value.value}
					/>
				) : null}
			</form>
			{scenario === "nameless" ? (
				<IColorPicker
					id="color"
					alpha={hasAlpha.value}
					swatches={swatches}
					v-model:value={value.value}
				/>
			) : null}
			<button
				type="button"
				id="preset"
				onClick={() => {
					value.value = "#16A34A";
				}}
			>
				Preset
			</button>
			<button
				type="button"
				id="clear"
				onClick={() => {
					value.value = "";
				}}
			>
				Clear
			</button>
			<button
				type="button"
				id="late"
				onClick={() => {
					hasAlpha.value = lateAlpha ?? hasAlpha.value;
					isReadonly.value = lateReadonly ?? isReadonly.value;
				}}
			>
				Late
			</button>
			<textarea id="clipboard" aria-label="Clipboard" />
			<output id="value">{value.value || "none"}</output>
			<output id="values">{values.value.join(" ")}</output>
			<output id="commits">{commits.value.join(" ")}</output>
		</div>
	);
}
