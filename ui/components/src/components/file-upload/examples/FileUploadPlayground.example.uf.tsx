import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";

/**
 * A File Upload for receipts, in a form that sends them as `receipts`, with every other prop left to its
 * default.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadPlayground() {
	const files = ref<Array<FileUploadItem>>([]);

	return (
		<form class="_width:full _max-width:[28rem]">
			<IField id="playground" label="Receipts">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="receipts"
							multiple={true}
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
		</form>
	);
}
