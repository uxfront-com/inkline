import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";
import { fileIn } from "./sent";

/**
 * One required file in a Field, with what its form sends. Send stops at an empty field and says why, and
 * Reset puts back the first list.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadForm() {
	const files = ref<Array<FileUploadItem>>([]);
	const sent = ref("");

	return (
		<form
			class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _font-size:sm"
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				sent.value = fileIn(event.currentTarget as HTMLFormElement, "cv");
			}}
			onReset={() => {
				sent.value = "";
			}}
		>
			<IField id="cv" label="Your CV" hint="A PDF, up to 5 MB." required={true}>
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="cv"
							accept=".pdf"
							maxSize={5_000_000}
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
			<div class="_display:flex _gap:xs">
				<IButton type="submit" color="primary" label="Send" />
				<IButton type="reset" variant="outline" label="Reset" />
			</div>
			<p class="_margin:0" role="status">
				{sent.value}
			</p>
		</form>
	);
}
