import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import IField from "../styled/IField.uf.tsx";
import type { FieldControlProps } from "../types.ts";

/**
 * A Field at each of the five sizes, from `xs` to `xl`. The Field hands its size to the Input.
 *
 * @title Sizes
 * @category Components/Forms/Field
 */
export default function FieldSizes() {
	const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
	return (
		<div class="_display:grid _width:full _max-width:[24rem] _gap:lg">
			{sizes.map((size) => (
				<IField
					key={size}
					id={`sizes-name-${size}`}
					size={size}
					label="Full name"
					hint="As it's written on your card"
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
								autocomplete="name"
							/>
						),
					}}
				</IField>
			))}
		</div>
	);
}
