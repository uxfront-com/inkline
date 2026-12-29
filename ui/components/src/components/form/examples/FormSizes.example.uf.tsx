import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IForm from "../styled/IForm.uf.tsx";

const SIZES = ["sm", "md", "lg"] as const;

/**
 * The space between the fields in each size. The fields and the Buttons keep sizes of their own.
 *
 * @requires interactivity
 * @category Components/Forms/Form
 */
export default function FormSizes() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(14rem,100%),1fr))] _gap:xl _width:full">
			{SIZES.map((size) => (
				<IForm
					key={size}
					id={`size-${size}`}
					size={size}
					aria-label={`Contact, ${size}`}
					onSubmit={(event: SubmitEvent) => {
						event.preventDefault();
					}}
				>
					<IField id={`size-${size}-name`} label="Name">
						{{
							default: (control) => (
								<IInput
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
									name="name"
									autocomplete="name"
								/>
							),
						}}
					</IField>
					<IField id={`size-${size}-company`} label="Company (optional)">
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
								/>
							),
						}}
					</IField>
					<IButton type="submit" label={`Save ${size}`} />
				</IForm>
			))}
		</div>
	);
}
