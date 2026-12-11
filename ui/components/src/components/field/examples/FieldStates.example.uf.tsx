import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/**
 * A Field in each state: required, which screen readers announce; optional, said in words in its
 * label; disabled, which disables its control and dims its label; and invalid, with its error.
 *
 * @title States
 * @category Components/Forms/Field
 */
export default function FieldStates() {
	const username = ref("ada");
	const email = ref("ada@");
	return (
		<div class="_display:grid _width:full _max-width:[36rem] _grid-template-columns:[repeat(auto-fit,minmax(14rem,1fr))] _gap:lg">
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<IField id="states-name" label="Full name" required={true}>
					{{
						default: (control: FieldControlProps) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								autocomplete="name"
							/>
						),
					}}
				</IField>
				<figcaption class="_font-size:xs _color:text-weak">
					Required, which screen readers announce
				</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<IField id="states-company" label="Company (optional)">
					{{
						default: (control: FieldControlProps) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								autocomplete="organization"
							/>
						),
					}}
				</IField>
				<figcaption class="_font-size:xs _color:text-weak">Optional, in words</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<IField id="states-username" label="Username" hint="You can't change it" disabled={true}>
					{{
						default: (control: FieldControlProps) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								v-model:value={username.value}
							/>
						),
					}}
				</IField>
				<figcaption class="_font-size:xs _color:text-weak">Disabled</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<IField
					id="states-email"
					label="Email address"
					error="Enter an email address in the correct format, like name@example.com"
				>
					{{
						default: (control: FieldControlProps) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								type="email"
								autocomplete="email"
								v-model:value={email.value}
							/>
						),
					}}
				</IField>
				<figcaption class="_font-size:xs _color:text-weak">Invalid</figcaption>
			</figure>
		</div>
	);
}
