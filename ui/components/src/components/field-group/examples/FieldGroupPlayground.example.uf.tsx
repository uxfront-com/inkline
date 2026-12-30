import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ISelect from "../../select/styled/ISelect.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

const currencies = [
	{ value: "eur", label: "EUR" },
	{ value: "usd", label: "USD" },
	{ value: "gbp", label: "GBP" },
];

/**
 * A currency, an amount and the button that converts it, joined and named "Convert money". It's a
 * column on a phone and a row from there up.
 *
 * @requires interactivity
 * @controls IFieldGroup.orientation
 * @category Components/Forms/Field Group
 */
export default function FieldGroupPlayground() {
	const currency = ref("eur");
	const amount = ref("100");
	return (
		<IFieldGroup label="Convert money" orientation="responsive">
			<ISelect
				name="currency"
				ariaLabel="Currency to convert from"
				options={currencies}
				v-model:value={currency.value}
			/>
			<IInput ariaLabel="Amount to convert" inputmode="decimal" v-model:value={amount.value} />
			<IButton label="Convert" color="primary" />
		</IFieldGroup>
	);
}
