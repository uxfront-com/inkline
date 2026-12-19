import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDialog from "../../dialog/styled/IDialog.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import ISelect from "../styled/ISelect.uf.tsx";
import { countries } from "./options";

// The Select is rendered inside the dialog, or the dialog would make it inert. The frame around an
// embed is as tall as its content, and the dialog opens inside it, so the example has a height of its
// own.
/**
 * A Select in a Dialog. Its panel opens on top of the Dialog, and the first `Escape` closes only the
 * panel, and the next one the Dialog.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectDialog() {
	const open = ref(false);
	const country = ref("fr");

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[26rem]">
			<IButton
				variant="outline"
				label="Edit address"
				onClick={() => {
					open.value = true;
				}}
			/>
			<IDialog
				id="select-dialog"
				title="Edit address"
				open={open.value}
				onClose={() => {
					open.value = false;
				}}
			>
				{{
					default: () => (
						<IField id="dialog-country" label="Country">
							{{
								default: (control) => (
									<ISelect
										id={control.id}
										ariaDescribedby={control.ariaDescribedby}
										ariaInvalid={control.ariaInvalid}
										required={control.required}
										disabled={control.disabled}
										size={control.size}
										name="dialog-country"
										options={countries}
										nativeOnTouch={false}
										v-model:value={country.value}
									/>
								),
							}}
						</IField>
					),
				}}
			</IDialog>
		</div>
	);
}
