import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";
import { german, persian } from "./labels";

/**
 * In German, and in Persian from right to left. `locale` sets the numbers and the sizes, and `labels` the
 * words. The page's `dir` mirrors it, and a file's name keeps its own direction.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadLanguages() {
	const receiptsDe = ref<Array<FileUploadItem>>([
		{ id: "hotel", name: "hotel.pdf", size: 1_240_000, status: "uploading", progress: 40 },
		{
			id: "taxi",
			name: "taxi.jpg",
			size: 310_000,
			status: "error",
			error: "Die Verbindung wurde unterbrochen",
		},
	]);
	const receiptsFa = ref<Array<FileUploadItem>>([
		{ id: "hotel", name: "hotel.pdf", size: 1_240_000, status: "uploading", progress: 40 },
		{ id: "taxi", name: "taxi.jpg", size: 310_000, status: "error", error: "ارتباط قطع شد" },
	]);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _font-size:sm">
			<div lang="de-DE" dir="ltr">
				<IField id="files-de" label="Belege">
					{{
						default: (control) => (
							<IFileUpload
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								multiple={true}
								locale="de-DE"
								labels={german}
								v-model:files={receiptsDe.value}
							/>
						),
					}}
				</IField>
			</div>
			<div lang="fa-IR" dir="rtl">
				<IField id="files-fa" label="رسیدها">
					{{
						default: (control) => (
							<IFileUpload
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								multiple={true}
								locale="fa-IR"
								labels={persian}
								v-model:files={receiptsFa.value}
							/>
						),
					}}
				</IField>
			</div>
		</div>
	);
}
