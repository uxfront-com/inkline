import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";

/**
 * The same file in the five sizes, which each File Upload takes from its Field.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadSizes() {
	const files = ref<Array<FileUploadItem>>([{ id: "cv", name: "cv.pdf", size: 240_000 }]);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _font-size:sm">
			<IField id="cv-xs" label="Your CV, xs" size="xs">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
			<IField id="cv-sm" label="Your CV, sm" size="sm">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
			<IField id="cv-md" label="Your CV, md" size="md">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
			<IField id="cv-lg" label="Your CV, lg" size="lg">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
			<IField id="cv-xl" label="Your CV, xl" size="xl">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
