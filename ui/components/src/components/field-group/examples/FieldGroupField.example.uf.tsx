import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ISelect from "../../select/styled/ISelect.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

const currencies = [
	{ value: "eur", label: "EUR" },
	{ value: "usd", label: "USD" },
	{ value: "gbp", label: "GBP" },
];

/**
 * A Field around a group, with a hint, and with an error. The Field's label, hint and error belong to
 * the amount, the group's main control, and the other controls name themselves.
 *
 * @requires interactivity
 * @category Components/Forms/Field Group
 */
export default function FieldGroupField() {
	const currency = ref("eur");
	const amount = ref("100");
	const wrong = ref("0");
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _justify-content:center _gap:lg">
			<IField id="amount" label="Amount" hint="Between 1 and 10,000">
				{{
					default: (control) => (
						<IFieldGroup label="Convert money" orientation="responsive">
							<ISelect
								name="price-currency"
								ariaLabel="Currency to convert from"
								options={currencies}
								v-model:value={currency.value}
							/>
							<IInput
								inputmode="decimal"
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								v-model:value={amount.value}
							/>
							<IButton label="Convert" color="primary" />
						</IFieldGroup>
					),
				}}
			</IField>
			<IField
				id="wrong-amount"
				label="Amount"
				hint="Between 1 and 10,000"
				error="Enter an amount of 1 or more"
			>
				{{
					default: (control) => (
						<IFieldGroup label="Convert money" orientation="responsive">
							<ISelect
								name="limit-currency"
								ariaLabel="Currency to convert from"
								options={currencies}
								v-model:value={currency.value}
							/>
							<IInput
								inputmode="decimal"
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								v-model:value={wrong.value}
							/>
							<IButton label="Convert" color="primary" />
						</IFieldGroup>
					),
				}}
			</IField>
		</div>
	);
}
