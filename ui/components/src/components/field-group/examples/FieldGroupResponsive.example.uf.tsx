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
 * Four controls with long German labels. Under `40rem` they're a column, so all four stay on screen on
 * a phone, and from there up they're a row.
 *
 * @requires interactivity
 * @category Components/Forms/Field Group
 */
export default function FieldGroupResponsive() {
	const currency = ref("eur");
	const amount = ref("100");
	return (
		<IFieldGroup label="Geld umrechnen" orientation="responsive" lang="de">
			<ISelect
				name="currency"
				ariaLabel="Ausgangswährung"
				options={currencies}
				v-model:value={currency.value}
			/>
			<IInput ariaLabel="Umzurechnender Betrag" inputmode="decimal" v-model:value={amount.value} />
			<IButton label="Gebühren anzeigen" variant="outline" />
			<IButton label="Betrag umrechnen" color="primary" />
		</IFieldGroup>
	);
}
