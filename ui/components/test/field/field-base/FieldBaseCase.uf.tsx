// A harness parent that fills the headless Field's slot with native controls, passing the slot's
// props by name. `scenario` picks what's in it:
//
// - `native`: a native `<input>` with a label, a hint and an error, required.
// - `no-id`: an empty `id`, which warns in development. Its label points nowhere, so the input
//   names itself.
// - `checkbox-label`: a `label` around a Checkbox, which names itself, so it warns.
// - `native-checkbox`: a native checkbox, rather than an Inkline control, so it warns.
// - `two-controls`: two inputs in one Field, so it warns.
import ICheckbox from "../../../src/components/checkbox/styled/ICheckbox.uf.tsx";
import IFieldBase from "../../../src/components/field/headless/IFieldBase.uf.tsx";
import type { FieldControlProps } from "../../../src/components/field/types.ts";

export default function FieldBaseCase({ scenario = "native" }: { scenario?: string }) {
	return (
		<>
			{scenario === "no-id" ? (
				<IFieldBase id="" label="Full name">
					{{
						default: (control: FieldControlProps) => (
							<input aria-label="Full name" aria-describedby={control.ariaDescribedby} />
						),
					}}
				</IFieldBase>
			) : scenario === "checkbox-label" ? (
				<IFieldBase id="terms" control="checkbox" label="Terms">
					{{
						default: (control: FieldControlProps) => (
							<ICheckbox id={control.id} label="I agree to the terms" />
						),
					}}
				</IFieldBase>
			) : scenario === "native-checkbox" ? (
				<IFieldBase id="news" control="checkbox">
					{{
						default: (control: FieldControlProps) => (
							<label>
								<input type="checkbox" id={control.id} />
								Send me news
							</label>
						),
					}}
				</IFieldBase>
			) : scenario === "two-controls" ? (
				<IFieldBase id="first" label="First name">
					{{
						default: (control: FieldControlProps) => (
							<>
								<input id={control.id} />
								<input aria-label="Last name" />
							</>
						),
					}}
				</IFieldBase>
			) : (
				<IFieldBase
					id="native-email"
					label="Email address"
					hint="We'll only use it to send your receipt"
					error="Enter your email address"
					required={true}
					size="lg"
				>
					{{
						default: (control: FieldControlProps) => (
							<input
								type="email"
								id={control.id}
								aria-describedby={control.ariaDescribedby}
								aria-invalid={control.ariaInvalid ? "true" : undefined}
								required={control.required}
								disabled={control.disabled}
							/>
						),
					}}
				</IFieldBase>
			)}
		</>
	);
}
