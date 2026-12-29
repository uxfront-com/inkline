import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";

/**
 * The two variants, then the two colors that stay the same in both themes. `variant` and `color` style the
 * area, as they do an Input, and the list keeps the page's own colors.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadVariants() {
	const files = ref<Array<FileUploadItem>>([]);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _font-size:sm">
			<IField id="variant-default" label="Photos, default">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="default"
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
			<IField id="variant-soft" label="Photos, soft">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							variant="soft"
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
			<IField id="color-light" label="Photos, light">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="light"
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
			<IField id="color-dark" label="Photos, dark">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							color="dark"
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
