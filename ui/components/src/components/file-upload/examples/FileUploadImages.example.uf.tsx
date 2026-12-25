import { ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";
import { beach, forest, thumbnailOf } from "./pictures";

/**
 * A small picture beside each name. The app makes one for each photo people add, and sets it as `image`.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadImages() {
	const files = ref<Array<FileUploadItem>>([
		{ id: "beach", name: "beach.jpg", size: 2_400_000, image: beach },
		{ id: "forest", name: "forest.jpg", size: 3_100_000, image: forest },
	]);

	async function draw(id: string) {
		const image = await thumbnailOf(id);
		if (image)
			files.value = files.value.map((item) => (item.id === id ? { ...item, image } : item));
	}
	watch(
		() => files.value.map((item) => item.id).join(),
		() => {
			for (const item of files.value) {
				if (!item.image) void draw(item.id);
			}
		},
	);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _font-size:sm">
			<IField id="images" label="Photos">
				{{
					default: (control) => (
						<IFileUpload
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							accept="image/*"
							multiple={true}
							v-model:files={files.value}
						/>
					),
				}}
			</IField>
		</div>
	);
}
