import { onUnmounted, ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";
import { advanced, started, waiting } from "./uploading";

/** How often the uploads move on, in milliseconds. */
const TICK = 300;
const PHOTOS: Array<FileUploadItem> = [
	{ id: "beach", name: "beach.jpg", size: 2_400_000 },
	{ id: "forest", name: "forest.jpg", size: 3_100_000 },
	{ id: "city", name: "city.jpg", size: 1_800_000 },
];

// A timer stands in for the server, so nothing leaves the page. It moves on only the files in the list, so
// a canceled one stops as it leaves. With a real request, `onCancel` is where you abort it.
/**
 * Three uploads, one that fails the first time, and any file you add. The app sets each file's `status`,
 * `progress` and `error`, and the File Upload shows them, and says how each upload ended.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadUploads() {
	const files = ref<Array<FileUploadItem>>(PHOTOS);
	/** The file whose next upload fails. */
	const failing = ref("");
	let timer: ReturnType<typeof setInterval> | undefined;

	function start(next: Array<FileUploadItem>, ids: Array<string>) {
		files.value = started(next, ids);
		clearInterval(timer);
		timer = setInterval(() => {
			files.value = advanced(files.value, failing.value);
			if (!files.value.some((item) => item.status === "uploading")) clearInterval(timer);
		}, TICK);
	}
	function sendThree() {
		failing.value = "forest";
		start(PHOTOS, ["beach", "forest", "city"]);
	}
	function retry(id: string) {
		failing.value = "";
		start(files.value, [id]);
	}

	// Files people add go out at once.
	watch(
		() => waiting(files.value).join(),
		() => {
			const ids = waiting(files.value);
			if (ids.length > 0) start(files.value, ids);
		},
	);
	onUnmounted(() => clearInterval(timer));

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _font-size:sm">
			<IField
				id="uploads"
				label="Photos"
				hint="Nothing leaves this page: a timer stands in for the server."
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
							multiple={true}
							v-model:files={files.value}
							onRetry={(id: string) => retry(id)}
						/>
					),
				}}
			</IField>
			<div>
				<IButton size="sm" label="Upload the three photos" onClick={() => sendThree()} />
			</div>
		</div>
	);
}
