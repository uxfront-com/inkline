import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";
import { chooseFive } from "./fiveFiles";

/**
 * A type, a size and a count, which the hint says before people choose. The button chooses five files the
 * way the picker does, so you see what's refused without looking for files that break each limit.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadLimits() {
	const files = ref<Array<FileUploadItem>>([]);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _font-size:sm">
			<IField id="limits" label="Receipts" hint="PDF or images, up to 1 MB each. You can add 2.">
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
							multiple={true}
							maxSize={1_000_000}
							maxFiles={2}
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
			<div>
				<IButton
					size="sm"
					variant="outline"
					label="Choose five files for me"
					onClick={() => chooseFive("limits")}
				/>
			</div>
		</div>
	);
}
