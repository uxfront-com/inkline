import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";
import type { FormError } from "../types.ts";
import { findErrors, messageFor, replaceError, textOf } from "./checks";
import type { Checks } from "./checks.ts";

const ORDER = ["company", "email"];
const GERMAN: Checks = {
	company: (data) =>
		textOf(data, "company") ? undefined : "Geben Sie die Unternehmensbezeichnung ein",
	email: (data) =>
		textOf(data, "email").includes("@")
			? undefined
			: "Geben Sie eine E-Mail-Adresse ein, zum Beispiel name@example.com",
};
const GERMAN_SENT = "Einladung gesendet";
const ARABIC: Checks = {
	company: (data) => (textOf(data, "company") ? undefined : "أدخل اسم الشركة"),
	// The two invisible marks around the address keep it from left to right.
	email: (data) =>
		textOf(data, "email").includes("@")
			? undefined
			: "أدخل عنوان بريد إلكتروني، مثل \u2066name@example.com\u2069",
};
const ARABIC_SENT = "أُرسلت الدعوة";

/**
 * German, with its long words, and Arabic, from right to left. Every word the Form adds is a prop:
 * `heading`, `errorLabel` and `status`.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormLanguages() {
	const germanErrors = ref<Array<FormError>>([]);
	const germanStatus = ref("");
	const germanCompany = ref("");
	const germanEmail = ref("");
	const arabicErrors = ref<Array<FormError>>([]);
	const arabicStatus = ref("");
	const arabicCompany = ref("");
	const arabicEmail = ref("");

	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(16rem,100%),1fr))] _gap:xl _width:full">
			<IForm
				id="german"
				lang="de"
				heading="Es gibt ein Problem"
				errorLabel="Fehler"
				v-model:errors={germanErrors.value}
				status={germanStatus.value}
				onCheck={(name: string) => {
					germanErrors.value = replaceError(
						germanErrors.value,
						name,
						findErrors("german", GERMAN),
						ORDER,
					);
				}}
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					germanErrors.value = findErrors("german", GERMAN);
					germanStatus.value = germanErrors.value.length === 0 ? GERMAN_SENT : "";
				}}
			>
				<IField
					id="german-company"
					label="Unternehmensbezeichnung"
					error={messageFor(germanErrors.value, "company")}
				>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="company"
								autocomplete="organization"
								v-model:value={germanCompany.value}
							/>
						),
					}}
				</IField>
				<IField
					id="german-email"
					label="E-Mail-Adresse"
					error={messageFor(germanErrors.value, "email")}
				>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="email"
								type="email"
								autocomplete="email"
								v-model:value={germanEmail.value}
							/>
						),
					}}
				</IField>
				<IButton type="submit" color="primary" label="Einladung senden" />
			</IForm>
			<IForm
				id="arabic"
				lang="ar"
				dir="rtl"
				heading="هناك مشكلة"
				errorLabel="خطأ"
				v-model:errors={arabicErrors.value}
				status={arabicStatus.value}
				onCheck={(name: string) => {
					arabicErrors.value = replaceError(
						arabicErrors.value,
						name,
						findErrors("arabic", ARABIC),
						ORDER,
					);
				}}
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					arabicErrors.value = findErrors("arabic", ARABIC);
					arabicStatus.value = arabicErrors.value.length === 0 ? ARABIC_SENT : "";
				}}
			>
				<IField
					id="arabic-company"
					label="اسم الشركة"
					error={messageFor(arabicErrors.value, "company")}
				>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="company"
								autocomplete="organization"
								v-model:value={arabicCompany.value}
							/>
						),
					}}
				</IField>
				<IField
					id="arabic-email"
					label="البريد الإلكتروني"
					error={messageFor(arabicErrors.value, "email")}
				>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="email"
								type="email"
								autocomplete="email"
								v-model:value={arabicEmail.value}
							/>
						),
					}}
				</IField>
				<IButton type="submit" color="primary" label="إرسال الدعوة" />
			</IForm>
		</div>
	);
}
