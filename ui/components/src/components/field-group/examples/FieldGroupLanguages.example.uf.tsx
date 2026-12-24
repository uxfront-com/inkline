import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ISelect from "../../select/styled/ISelect.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

const currencies = [
	{ value: "eur", label: "يورو" },
	{ value: "usd", label: "دولار" },
];

/**
 * Arabic, right to left. The row starts on the right, and its corners and borders follow.
 *
 * @requires interactivity
 * @category Components/Forms/Field Group
 */
export default function FieldGroupLanguages() {
	const currency = ref("eur");
	const amount = ref("100");
	return (
		<IFieldGroup label="تحويل الأموال" orientation="responsive" lang="ar" dir="rtl">
			<ISelect
				name="currency"
				ariaLabel="العملة"
				options={currencies}
				v-model:value={currency.value}
			/>
			<IInput ariaLabel="المبلغ" inputmode="decimal" v-model:value={amount.value} />
			<IButton label="تحويل" color="primary" />
		</IFieldGroup>
	);
}
