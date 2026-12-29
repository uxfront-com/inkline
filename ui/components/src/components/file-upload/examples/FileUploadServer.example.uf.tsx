import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import { fileOf } from "../files";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";
import { summaryOf } from "./sent";

/**
 * Two files already on the server, and what Save would tell it. `fileOf` has a `File` for the new ones alone,
 * and `onRemove` says which file went, so the app deletes it only once people save.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadServer() {
	const files = ref<Array<FileUploadItem>>([
		{ id: "file-31", name: "contract.pdf", size: 120_000, status: "done" },
		{ id: "file-32", name: "floor-plan.png", size: 860_000, status: "done" },
	]);
	const removed = ref<Array<string>>([]);
	const saved = ref("");

	return (
		<form
			class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _font-size:sm"
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				saved.value = summaryOf(files.value, removed.value);
			}}
		>
			<IField id="documents" label="Documents">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="documents"
							multiple={true}
							v-model:files={files.value}
							onRemove={(id: string) => {
								if (!fileOf(id)) removed.value = [...removed.value, id];
							}}
						/>
					),
				}}
			</IField>
			<div>
				<IButton type="submit" color="primary" label="Save" />
			</div>
			<p class="_margin:0" role="status">
				{saved.value}
			</p>
		</form>
	);
}
