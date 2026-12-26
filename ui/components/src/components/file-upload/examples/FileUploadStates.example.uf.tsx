import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";

/**
 * One with an error from the server, a disabled one, and one people can only look at.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadStates() {
	const passport = ref<Array<FileUploadItem>>([]);
	const visa = ref<Array<FileUploadItem>>([]);
	const contract = ref<Array<FileUploadItem>>([
		{ id: "file-31", name: "contract.pdf", size: 120_000 },
	]);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _font-size:sm">
			<IField
				id="state-error"
				label="Your passport"
				error="We couldn't read the photo page. Add a sharper scan."
			>
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							accept=".pdf,image/*"
							v-model:files={passport.value}
						/>
					),
				}}
			</IField>
			<IField id="state-disabled" label="Your visa" disabled={true}>
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:files={visa.value}
						/>
					),
				}}
			</IField>
			<IField id="state-readonly" label="Your contract">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							readonly={true}
							v-model:files={contract.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
