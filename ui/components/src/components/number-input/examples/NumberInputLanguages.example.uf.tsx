import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import INumberInput from "../styled/INumberInput.uf.tsx";
import { german, persian } from "./labels";

/**
 * One distance in American English, in German and in Persian. `locale` sets the separators and the digits people
 * read and type, and `labels` the Number Input's words. The page's `dir` mirrors the field, and the number keeps
 * its own order.
 *
 * @requires interactivity
 * @category Components/Forms/Number Input
 */
export default function NumberInputLanguages() {
	const distance = ref<number | null>(1234.5);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[20rem]">
			<div lang="en-US" dir="ltr">
				<IField id="distance-us" label="Distance, in kilometers">
					{{
						default: (control) => (
							<INumberInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								step={0.5}
								locale="en-US"
								v-model:value={distance.value}
							/>
						),
					}}
				</IField>
			</div>
			<div lang="de-DE" dir="ltr">
				<IField id="distance-de" label="Entfernung, in Kilometern">
					{{
						default: (control) => (
							<INumberInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								step={0.5}
								locale="de-DE"
								labels={german}
								v-model:value={distance.value}
							/>
						),
					}}
				</IField>
			</div>
			<div lang="fa-IR" dir="rtl">
				<IField id="distance-fa" label="مسافت، به کیلومتر">
					{{
						default: (control) => (
							<INumberInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								step={0.5}
								locale="fa-IR"
								labels={persian}
								v-model:value={distance.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
