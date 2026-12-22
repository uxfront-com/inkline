// A harness parent. Each `scenario` renders a different set, with room below it for an open panel,
// and `Before` and `After` buttons around it:
//
// - `default`: a Country Combobox, named by `ariaLabel`, with nothing picked, bound.
// - `picked`: the same, with Spain picked.
// - `unbound`: the same, with no binding.
// - `grouped`: Destinations, two groups with a separator between them, and a disabled Australia.
// - `multiple`: a Countries Combobox with France and Germany picked, bound, and a button of the
//   page's own that drops France.
// - `custom`: `allowCustomValue`, in a form of its own.
// - `creatable`: `creatable`, in a form of its own.
// - `creatable-multiple`: the same, for several values.
// - `form`: a form with a required Country, a multiple Countries with Spain picked, a City with a
//   typed Lyon, and Send and Reset buttons.
// - `field`: a Country Combobox in an `IField`, with a label, a hint and an error.
// - `field-disabled`: the same in a disabled Field.
// - `dialog`: a Country Combobox in an open `IDialog`.
// - `disabled` and `readonly`: a multiple Combobox with two values, disabled or read-only.
// - `sizes`: a Combobox at each of the five sizes.
// - `icons`: Labels, with an icon slot, a leading icon and two values.
// - `long`: countries with accents, more than fit a small screen.
// - `remote`: `filter={false}`, with options the page narrows from `text`.
// - `named`: a multiple Combobox in German, with its strings through props.
// - `attributes`: a class, a style, a test id and a `title` on the Combobox, and `form`.
// - `nameless`: a Combobox with no name, no `id` and no `name`, which warns in development.
// - `conflict`: `allowCustomValue` with `multiple`, which warns in development.
// - `other-form`: a Combobox inside one form that belongs to another, through `form`.
// - `driven`: the default Combobox, with buttons of the page's own that set its value, its text and
//   its options.
// - `own-text`: the same with `allowCustomValue`, and "france" typed as a value of its own.
//
// It emits `valueChange` with the value as JSON as it changes, `textChange`, `create` and
// `dialogClose`.
import { computed, defineEmits, ref, watch } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import ICombobox from "../../../src/components/combobox/styled/ICombobox.uf.tsx";
import type { ComboboxProps } from "../../../src/components/combobox/types.ts";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import IField from "../../../src/components/field/styled/IField.uf.tsx";
import type { SelectItem } from "../../../src/components/select/types.ts";

export interface ComboboxCaseProps extends Pick<ComboboxProps, "color" | "variant" | "size"> {
	scenario?:
		| "default"
		| "picked"
		| "unbound"
		| "grouped"
		| "multiple"
		| "custom"
		| "creatable"
		| "creatable-multiple"
		| "form"
		| "field"
		| "field-disabled"
		| "dialog"
		| "disabled"
		| "readonly"
		| "sizes"
		| "icons"
		| "long"
		| "remote"
		| "named"
		| "attributes"
		| "nameless"
		| "conflict"
		| "other-form"
		| "own-text"
		| "driven";
}

export default function ComboboxCase({
	scenario = "default",
	color,
	variant,
	size,
}: ComboboxCaseProps) {
	const emit = defineEmits<{
		valueChange: [value: string];
		textChange: [text: string];
		create: [text: string];
		dialogClose: [reason: string];
	}>();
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
				{ value: "au", label: "Australia", disabled: true },
				{ value: "nz", label: "New Zealand" },
			],
		},
	];
	const labels: Array<SelectItem> = [
		{ value: "bug", label: "Bug" },
		{ value: "docs", label: "Docs" },
		{ value: "feature", label: "Feature" },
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
		{ value: "gr", label: "Greece" },
		{ value: "is", label: "Iceland" },
		{ value: "ie", label: "Ireland" },
		{ value: "it", label: "Italy" },
		{ value: "jp", label: "Japan" },
		{ value: "mx", label: "México" },
		{ value: "nz", label: "New Zealand" },
		{ value: "no", label: "Norway" },
		{ value: "pt", label: "Portugal" },
		{ value: "st", label: "São Tomé and Príncipe" },
		{ value: "es", label: "Spain" },
		{ value: "se", label: "Sweden" },
		{ value: "ch", label: "Switzerland" },
		{ value: "gb", label: "United Kingdom" },
	];
	const one = ref<string>(
		scenario === "own-text" ? "france" : scenario === "picked" || scenario === "driven" ? "es" : "",
	);
	const many = ref<Array<string>>(
		scenario === "icons"
			? ["bug", "docs"]
			: scenario === "creatable-multiple"
				? ["bug"]
				: ["fr", "de"],
	);
	const sent = ref(["es"]);
	const city = ref("Lyon");
	const text = ref("");
	const changing = ref([...countries]);
	const dialogOpen = ref(scenario === "dialog");
	/** What a server would send back for `text`: labels that start with it, and never what's picked. */
	const remote = computed(() =>
		countries.filter(
			(item) =>
				"label" in item &&
				text.value &&
				item.label.toLowerCase().startsWith(text.value.toLowerCase()),
		),
	);
	watch(
		() => one.value,
		(next) => emit("valueChange", JSON.stringify(next)),
	);
	watch(
		() => many.value,
		(next) => emit("valueChange", JSON.stringify(next)),
	);
	watch(
		() => text.value,
		(next) => emit("textChange", next),
	);

	return (
		<div style="padding: 24px 24px 340px">
			<IButton id="before" label="Before" />
			{scenario === "default" || scenario === "picked" ? (
				<ICombobox
					id="country"
					name="country"
					ariaLabel="Country"
					placeholder="Search countries"
					options={countries}
					color={color}
					variant={variant}
					size={size}
					v-model:value={one.value}
					v-model:text={text.value}
				/>
			) : null}
			{scenario === "unbound" ? (
				<ICombobox id="country" name="country" ariaLabel="Country" options={countries} />
			) : null}
			{scenario === "grouped" ? (
				<ICombobox
					id="destination"
					name="destination"
					ariaLabel="Destination"
					options={destinations}
					v-model:value={one.value}
				/>
			) : null}
			{scenario === "multiple" ? (
				<ICombobox
					id="countries"
					name="countries"
					ariaLabel="Countries"
					placeholder="Search countries"
					options={countries}
					multiple={true}
					v-model:value={many.value}
					v-model:text={text.value}
				/>
			) : null}
			{scenario === "multiple" ? (
				<button
					type="button"
					id="drop-france"
					onClick={() => {
						many.value = many.value.filter((each) => each !== "fr");
					}}
				>
					Drop France
				</button>
			) : null}
			{scenario === "custom" ? (
				<form id="order" aria-label="Order">
					<ICombobox
						id="country"
						name="country"
						ariaLabel="Country"
						options={countries}
						allowCustomValue={true}
						v-model:value={one.value}
					/>
				</form>
			) : null}
			{scenario === "creatable" ? (
				<form id="order" aria-label="Order">
					<ICombobox
						id="label"
						name="label"
						ariaLabel="Label"
						options={labels}
						creatable={true}
						v-model:value={one.value}
						onCreate={(created: string) => emit("create", created)}
					/>
				</form>
			) : null}
			{scenario === "creatable-multiple" ? (
				<form id="order" aria-label="Order">
					<ICombobox
						id="labels"
						name="labels"
						ariaLabel="Labels"
						options={labels}
						creatable={true}
						multiple={true}
						v-model:value={many.value}
						onCreate={(created: string) => emit("create", created)}
					/>
				</form>
			) : null}
			{scenario === "form" ? (
				<form id="order" aria-label="Order">
					<ICombobox
						id="country"
						name="country"
						ariaLabel="Country"
						placeholder="Search countries"
						options={countries}
						required={true}
					/>
					<ICombobox
						id="countries"
						name="countries"
						ariaLabel="Countries"
						options={countries}
						multiple={true}
						v-model:value={sent.value}
					/>
					<ICombobox
						id="city"
						name="city"
						ariaLabel="City"
						options={[{ value: "par", label: "Paris" }]}
						allowCustomValue={true}
						v-model:value={city.value}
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
							<ICombobox
								id={control.id}
								name="country"
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								placeholder="Search countries"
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
							<ICombobox
								id="country"
								name="country"
								ariaLabel="Country"
								placeholder="Search countries"
								options={countries}
								v-model:value={one.value}
							/>
						),
					}}
				</IDialog>
			) : null}
			{scenario === "disabled" || scenario === "readonly" ? (
				<ICombobox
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
					<ICombobox id="size-xs" ariaLabel="Extra small" size="xs" options={countries} />
					<ICombobox id="size-sm" ariaLabel="Small" size="sm" options={countries} />
					<ICombobox id="size-md" ariaLabel="Medium" size="md" options={countries} />
					<ICombobox id="size-lg" ariaLabel="Large" size="lg" options={countries} />
					<ICombobox id="size-xl" ariaLabel="Extra large" size="xl" options={countries} />
				</>
			) : null}
			{scenario === "icons" ? (
				<ICombobox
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
				</ICombobox>
			) : null}
			{scenario === "long" ? (
				<ICombobox
					id="nation"
					name="nation"
					ariaLabel="Country"
					placeholder="Search countries"
					options={nations}
					v-model:value={one.value}
				/>
			) : null}
			{scenario === "remote" ? (
				<ICombobox
					id="country"
					name="country"
					ariaLabel="Country"
					options={remote.value}
					filter={false}
					v-model:value={one.value}
					v-model:text={text.value}
				/>
			) : null}
			{scenario === "named" ? (
				<ICombobox
					id="laender"
					name="laender"
					ariaLabel="Länder"
					options={countries}
					multiple={true}
					creatable={true}
					createLabel="„{text}“ anlegen"
					emptyLabel="Keine Treffer"
					resultLabel="{count} Treffer gefunden"
					resultsLabel="{count} Treffer"
					toggleLabel="Vorschläge"
					removeLabel="{label} entfernen"
					removedLabel="{label} entfernt"
					v-model:value={many.value}
				/>
			) : null}
			{scenario === "attributes" ? (
				<ICombobox
					id="country"
					name="country"
					ariaLabel="Country"
					options={countries}
					form="elsewhere"
					autocomplete="country-name"
					class="mine"
					style="max-width: 20rem"
					data-testid="country-combobox"
					title="Where you live"
				/>
			) : null}
			{scenario === "nameless" ? <ICombobox options={countries} /> : null}
			{scenario === "conflict" ? (
				<ICombobox
					id="countries"
					ariaLabel="Countries"
					options={countries}
					multiple={true}
					allowCustomValue={true}
				/>
			) : null}
			{scenario === "other-form" ? (
				<>
					<form id="order" aria-label="Order">
						<ICombobox
							id="country"
							name="country"
							ariaLabel="Country"
							options={countries}
							form="address"
							v-model:value={one.value}
						/>
					</form>
					<form id="address" aria-label="Address"></form>
				</>
			) : null}
			{scenario === "driven" || scenario === "own-text" ? (
				<>
					<ICombobox
						id="country"
						name="country"
						ariaLabel="Country"
						options={changing.value}
						allowCustomValue={scenario === "own-text"}
						v-model:value={one.value}
						v-model:text={text.value}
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
					<button
						type="button"
						id="set-text"
						onClick={() => {
							text.value = "land";
						}}
					>
						Search land
					</button>
					<button
						type="button"
						id="add-austria"
						onClick={() => {
							changing.value = [{ value: "at", label: "Austria" }, ...changing.value];
						}}
					>
						Add Austria
					</button>
					<button
						type="button"
						id="drop-germany"
						onClick={() => {
							changing.value = changing.value.filter(
								(item) => !("value" in item) || item.value !== "de",
							);
						}}
					>
						Drop Germany
					</button>
				</>
			) : null}
			<IButton id="after" label="After" />
		</div>
	);
}
