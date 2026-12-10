// A harness parent: it binds the group's `value` model to its own state, shows that state, and emits
// `change` whenever the model writes it. With `attributes`, it renders a group described by the
// declared prop. With `none`, it renders a second group, which nothing binds, whose options include
// one with an empty value, beside the bound group, which gains the same option. `hint`, `error` and
// `required` pass on to the group, and `extra` fills its default slot. With `form`, the group sits in
// a form, with a button after it. With `sizes`, it renders one group at each of the five sizes.
// With `contract`, it renders the Open Components contract's own example, a required "delivery"
// group with a hint, an error and "express" checked, and nothing around it.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import IRadioGroup from "../../../src/components/radio/styled/IRadioGroup.uf.tsx";

export default function RadioGroupCase({
	initial = "apple",
	readonly = false,
	disabled = false,
	attributes = false,
	none = false,
	hint,
	error,
	required = false,
	extra = false,
	form = false,
	sizes = false,
	contract = false,
}: {
	initial?: string;
	readonly?: boolean;
	disabled?: boolean;
	attributes?: boolean;
	none?: boolean;
	hint?: string;
	error?: string;
	required?: boolean;
	extra?: boolean;
	form?: boolean;
	sizes?: boolean;
	contract?: boolean;
}) {
	const emit = defineEmits<{ change: [value: string | undefined] }>();
	const value = ref<string | undefined>(initial);
	watch(
		() => value.value,
		(current) => emit("change", current),
	);
	const options = [
		{ value: "apple", label: "Apple" },
		{ value: "pear", label: "Pear" },
	];
	const delivery = ref<string | undefined>("express");

	return (
		<>
			{contract ? (
				<IRadioGroup
					name="delivery"
					legend="Delivery"
					hint="Express arrives the next working day"
					error="Choose how you'd like your order delivered"
					required={true}
					options={[
						{ value: "standard", label: "Standard" },
						{ value: "express", label: "Express" },
					]}
					v-model:value={delivery.value}
				/>
			) : sizes ? (
				<div>
					<IRadioGroup size="xs" name="size-xs" legend="Extra small" options={options} />
					<IRadioGroup size="sm" name="size-sm" legend="Small" options={options} />
					<IRadioGroup name="size-md" legend="Medium" options={options} />
					<IRadioGroup size="lg" name="size-lg" legend="Large" options={options} />
					<IRadioGroup size="xl" name="size-xl" legend="Extra large" options={options} />
				</div>
			) : form ? (
				<div>
					<form aria-label="Order">
						<IRadioGroup
							name="fruit"
							legend="Fruit"
							disabled={disabled}
							options={[...options, { value: "plum", label: "Plum", disabled: true }]}
							v-model:value={value.value}
						/>
						<button type="button">Next</button>
					</form>
					<output>{value.value}</output>
				</div>
			) : (
				<div>
					<IRadioGroup
						id="fruit"
						legend="Fruit"
						name="fruit"
						hint={hint}
						error={error}
						required={required}
						color="dark"
						size="lg"
						orientation="horizontal"
						readonly={readonly}
						disabled={disabled}
						ariaDescribedby={attributes ? "fruit-note" : undefined}
						options={[
							...options,
							{ value: "plum", label: "Plum", disabled: true },
							{ value: "fig" },
							...(none ? [{ value: "", label: "None" }] : []),
						]}
						v-model:value={value.value}
					>
						{extra ? <p>Pick what's in season.</p> : null}
					</IRadioGroup>
					{none && (
						<IRadioGroup
							id="veg"
							legend="Vegetable"
							name="veg"
							options={[
								{ value: "leek", label: "Leek" },
								{ value: "", label: "No vegetable" },
							]}
						/>
					)}
					{attributes ? <p id="fruit-note">Pick one.</p> : null}
					<output>{value.value}</output>
				</div>
			)}
		</>
	);
}
