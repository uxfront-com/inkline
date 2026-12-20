// A harness parent. Each `scenario` renders a different set, with room below it for an open panel,
// and `Before` and `After` buttons around it:
//
// - `default`: a Country Select, named by `ariaLabel`, with nothing picked, bound.
// - `picked`: the same, with Spain picked.
// - `grouped`: Destinations, two groups with a separator between them, and a disabled Australia.
// - `multiple`: a Countries Select with France and Germany picked, bound.
// - `form`: a form with a required Country, a multiple Countries with Spain picked, and
//   Send and Reset buttons.
// - `field`: a Country Select in an `IField`, with a label, a hint and an error.
// - `field-disabled`: the same in a disabled Field.
// - `dialog`: a Country Select in an open `IDialog`.
// - `disabled` and `readonly`: a multiple Select with two values, disabled or read-only.
// - `sizes`: a Select at each of the five sizes.
// - `icons`: Labels, with an icon slot, a leading icon and two values.
// - `long`: twenty-four countries, more than fit a small screen.
// - `named`: a multiple Select in German, with its strings through props.
// - `attributes`: a class, a style, a test id and a `title` on the Select, and `form`.
// - `nameless`: a Select with no name, no `id` and no `name`, which warns in development.
// - `driven`: the default Select, with buttons of the page's own that set its value.
//
// It emits `valueChange` with the value as JSON as it changes, and `dialogClose`.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import IField from "../../../src/components/field/styled/IField.uf.tsx";
import ISelect from "../../../src/components/select/styled/ISelect.uf.tsx";
import type { SelectItem, SelectProps } from "../../../src/components/select/types.ts";

export interface SelectCaseProps extends Pick<SelectProps, "color" | "variant" | "size"> {
	scenario?:
		| "default"
		| "picked"
		| "grouped"
		| "multiple"
		| "form"
		| "field"
		| "field-disabled"
		| "dialog"
		| "disabled"
		| "readonly"
		| "sizes"
		| "icons"
		| "long"
		| "named"
		| "attributes"
		| "nameless"
		| "driven";
}

export default function SelectCase({
	scenario = "default",
	color,
	variant,
	size,
}: SelectCaseProps) {
	const emit = defineEmits<{ valueChange: [value: string]; dialogClose: [reason: string] }>();
	const countries: Array<SelectItem> = [
		{ value: "fr", label: "France" },
		{ value: "de", label: "Germany" },
		{ value: "es", label: "Spain" },
		{ value: "nz", label: "New Zealand" },
		{ value: "pt", label: "Portugal" },
	];
	const destinations: Array<SelectItem> = [
		{
			label: "Europe",
			options: [
				{ value: "fr", label: "France" },
				{ value: "es", label: "Spain" },
			],
		},
		{ separator: true },
		{
			label: "Oceania",
			options: [
				{ value: "nz", label: "New Zealand" },
				{ value: "au", label: "Australia", disabled: true },
			],
		},
	];
	const labels: Array<SelectItem> = [
		{ value: "bug", label: "Bug" },
		{ value: "feature", label: "Feature" },
		{ value: "docs", label: "Docs" },
		{ value: "question", label: "Question" },
	];
	const nations: Array<SelectItem> = [
		{ value: "al", label: "Albania" },
		{ value: "at", label: "Austria" },
		{ value: "be", label: "Belgium" },
		{ value: "ci", label: "Côte d'Ivoire" },
		{ value: "cw", label: "Curaçao" },
		{ value: "dk", label: "Denmark" },
		{ value: "fi", label: "Finland" },
		{ value: "fr", label: "France" },
		{ value: "de", label: "Germany" },
		{ value: "is", label: "Iceland" },
		{ value: "ie", label: "Ireland" },
		{ value: "it", label: "Italy" },
		{ value: "nl", label: "Netherlands" },
		{ value: "nc", label: "New Caledonia" },
		{ value: "nz", label: "New Zealand" },
		{ value: "no", label: "Norway" },
		{ value: "pt", label: "Portugal" },
		{ value: "re", label: "Réunion" },
		{ value: "st", label: "São Tomé and Príncipe" },
		{ value: "es", label: "Spain" },
		{ value: "se", label: "Sweden" },
		{ value: "ch", label: "Switzerland" },
		{ value: "tr", label: "Türkiye" },
		{ value: "gb", label: "United Kingdom" },
	];
	const one = ref<string>(scenario === "picked" ? "es" : "");
	const many = ref<Array<string>>(scenario === "icons" ? ["bug", "docs"] : ["fr", "de"]);
	const sent = ref<Array<string>>(["es"]);
	const dialogOpen = ref(scenario === "dialog");

	watch(
		() => one.value,
		(next) => emit("valueChange", JSON.stringify(next)),
	);
	watch(
		() => many.value,
		(next) => emit("valueChange", JSON.stringify(next)),
	);

	return (
		<div style="padding: 24px 24px 360px">
			<IButton id="before" label="Before" />
			{scenario === "default" || scenario === "picked" ? (
				<ISelect
					id="country"
					name="country"
					ariaLabel="Country"
					placeholder="Pick a country"
					options={countries}
					color={color}
					variant={variant}
					size={size}
					v-model:value={one.value}
				/>
			) : null}
			{scenario === "grouped" ? (
				<ISelect
					id="destination"
					name="destination"
					ariaLabel="Destination"
					placeholder="Pick a destination"
					options={destinations}
					v-model:value={one.value}
				/>
			) : null}
			{scenario === "multiple" ? (
				<ISelect
					id="countries"
					name="countries"
					ariaLabel="Countries"
					placeholder="Pick countries"
					options={countries}
					multiple={true}
					v-model:value={many.value}
				/>
			) : null}
			{scenario === "form" ? (
				<form id="order" aria-label="Order">
					<ISelect
						id="country"
						name="country"
						ariaLabel="Country"
						placeholder="Pick a country"
						options={countries}
						required={true}
					/>
					<ISelect
						id="countries"
						name="countries"
						ariaLabel="Countries"
						options={countries}
						multiple={true}
						v-model:value={sent.value}
					/>
					<button type="submit" id="send">
						Send
					</button>
					<button type="reset" id="reset">
						Reset
					</button>
				</form>
			) : null}
			{scenario === "field" || scenario === "field-disabled" ? (
				<IField
					id="country"
					label="Country"
					hint="Where we ship your order"
					error="Pick a country"
					required={true}
					disabled={scenario === "field-disabled"}
				>
					{{
						default: (control) => (
							<ISelect
								id={control.id}
								name="country"
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								placeholder="Pick a country"
								options={countries}
								v-model:value={one.value}
							/>
						),
					}}
				</IField>
			) : null}
			{scenario === "dialog" ? (
				<IDialog
					id="address"
					title="Edit address"
					open={dialogOpen.value}
					onClose={(reason: string) => {
						emit("dialogClose", reason);
						dialogOpen.value = false;
					}}
				>
					{{
						default: () => (
							<ISelect
								id="country"
								name="country"
								ariaLabel="Country"
								placeholder="Pick a country"
								options={countries}
								v-model:value={one.value}
							/>
						),
					}}
				</IDialog>
			) : null}
			{scenario === "disabled" || scenario === "readonly" ? (
				<ISelect
					id="countries"
					name="countries"
					ariaLabel="Countries"
					options={countries}
					multiple={true}
					disabled={scenario === "disabled"}
					readonly={scenario === "readonly"}
					v-model:value={many.value}
				/>
			) : null}
			{scenario === "sizes" ? (
				<>
					<ISelect id="size-xs" ariaLabel="Extra small" size="xs" options={countries} />
					<ISelect id="size-sm" ariaLabel="Small" size="sm" options={countries} />
					<ISelect id="size-md" ariaLabel="Medium" size="md" options={countries} />
					<ISelect id="size-lg" ariaLabel="Large" size="lg" options={countries} />
					<ISelect id="size-xl" ariaLabel="Extra large" size="xl" options={countries} />
				</>
			) : null}
			{scenario === "icons" ? (
				<ISelect
					id="labels"
					name="labels"
					ariaLabel="Labels"
					options={labels}
					multiple={true}
					v-model:value={many.value}
				>
					{{
						leading: () => (
							<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
								<path d="M2 2h6l6 6-6 6-6-6z" />
							</svg>
						),
						icon: (scope) => (
							<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
								<circle cx="8" cy="8" r={scope.option.value === "bug" ? "6" : "4"} />
							</svg>
						),
					}}
				</ISelect>
			) : null}
			{scenario === "long" ? (
				<ISelect
					id="nation"
					name="nation"
					ariaLabel="Country"
					placeholder="Pick a country"
					options={nations}
					v-model:value={one.value}
				/>
			) : null}
			{scenario === "named" ? (
				<ISelect
					id="laender"
					name="laender"
					ariaLabel="Länder"
					options={countries}
					multiple={true}
					removeLabel="{label} entfernen"
					removedLabel="{label} entfernt"
					countLabel="{count} ausgewählt"
					v-model:value={many.value}
				/>
			) : null}
			{scenario === "attributes" ? (
				<ISelect
					id="country"
					name="country"
					ariaLabel="Country"
					options={countries}
					form="elsewhere"
					autocomplete="country"
					class="mine"
					style="max-width: 20rem"
					data-testid="country-select"
					title="Where you live"
				/>
			) : null}
			{scenario === "nameless" ? <ISelect options={countries} /> : null}
			{scenario === "driven" ? (
				<>
					<ISelect
						id="country"
						name="country"
						ariaLabel="Country"
						placeholder="Pick a country"
						options={countries}
						v-model:value={one.value}
					/>
					<button
						type="button"
						id="set-pt"
						onClick={() => {
							one.value = "pt";
						}}
					>
						Portugal
					</button>
					<button
						type="button"
						id="set-none"
						onClick={() => {
							one.value = "";
						}}
					>
						Clear
					</button>
				</>
			) : null}
			<IButton id="after" label="After" />
		</div>
	);
}
