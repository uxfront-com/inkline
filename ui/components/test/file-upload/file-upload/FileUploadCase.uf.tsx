// A harness parent. It renders one File Upload in a form, bound to a list that starts at `start`, and
// buttons of the page's own that change what it's given. `scenario` puts it somewhere else:
//
// - `default`: the styled one, named by a label.
// - `headless`: the headless one, named by `ariaLabel`.
// - `field`: in a Field.
// - `custom`: with a class, a test id, a title and an icon of its own.
// - `unbound`: with nothing bound.
// - `dialog`: in an open Dialog.
// - `wrong`: with no name, two files with one id, and a `maxFiles` alone.
//
// `#log` lists each change of the list it reports and each event, and `#files` what's in the list, with a
// star after each file `fileOf` has. `#patch` merges the changes in `#patch-data` into the files they
// name, as an app does while it sends them.
import { ref, watch } from "@uxfront/unframework";

import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import IField from "../../../src/components/field/styled/IField.uf.tsx";
import { fileOf } from "../../../src/components/file-upload/files";
import IFileUploadBase from "../../../src/components/file-upload/headless/IFileUploadBase.uf.tsx";
import IFileUpload from "../../../src/components/file-upload/styled/IFileUpload.uf.tsx";
import type {
	FileUploadItem,
	FileUploadLabels,
} from "../../../src/components/file-upload/types.ts";

export interface FileUploadCaseProps {
	scenario?: "default" | "headless" | "field" | "custom" | "unbound" | "dialog" | "wrong";
	start?: Array<FileUploadItem>;
	multiple?: boolean;
	accept?: string;
	capture?: "user" | "environment";
	maxSize?: number;
	maxFiles?: number;
	required?: boolean;
	readonly?: boolean;
	disabled?: boolean;
	invalid?: boolean;
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	locale?: string;
	labels?: Partial<FileUploadLabels>;
	describedby?: string;
	error?: string;
	dir?: "ltr" | "rtl";
	/** The page turns every change down, by putting back the list it started with. */
	refuses?: boolean;
	/** The page starts to send each new file as it joins the list. */
	uploads?: boolean;
	/** What `#late` changes them to. */
	lateMaxSize?: number;
	lateReadonly?: boolean;
	lateDisabled?: boolean;
}

/** What `#patch` was given: changes for each file, by name, or for every file, under `*`. */
const patched = (files: Array<FileUploadItem>): Array<FileUploadItem> => {
	const { value } = document.querySelector("#patch-data") as HTMLInputElement;
	const changes = JSON.parse(value) as Record<string, Partial<FileUploadItem>>;
	return files.map((item) => ({ ...item, ...changes["*"], ...changes[item.name] }));
};

const show = (files: Array<FileUploadItem>) =>
	files.map(({ id, name }) => `${name}${fileOf(id) ? "*" : ""}`).join(",");

const nameOf = (id: string) => fileOf(id)?.name ?? id;

export default function FileUploadCase({
	scenario = "default",
	start,
	multiple = false,
	accept,
	capture,
	maxSize,
	maxFiles,
	required = false,
	readonly = false,
	disabled = false,
	invalid = false,
	size,
	locale,
	labels,
	describedby,
	error,
	dir = "ltr",
	refuses = false,
	uploads = false,
	lateMaxSize,
	lateReadonly,
	lateDisabled,
}: FileUploadCaseProps) {
	const files = ref<Array<FileUploadItem>>(start ?? []);
	const kept = ref<Array<FileUploadItem>>([]);
	const log = ref<Array<string>>([]);
	const shown = ref(true);
	const isOpen = ref(true);
	const limit = ref(maxSize);
	const isReadonly = ref(readonly);
	const isDisabled = ref(disabled);
	watch(
		() => files.value.map(({ id }) => id).join(),
		() => {
			log.value = [...log.value, `files:${show(files.value)}`];
			if (refuses) {
				files.value = start ?? [];
			}
			if (uploads && files.value.some(({ id, status }) => fileOf(id) && !status)) {
				files.value = files.value.map((item) =>
					item.status ? item : { ...item, status: "uploading" as const, progress: 0 },
				);
			}
		},
	);
	const hear = (event: string, id: string) => {
		log.value = [...log.value, `${event}:${nameOf(id)}`];
	};

	return (
		<div dir={dir}>
			<form id="form" onSubmit={(event: Event) => event.preventDefault()}>
				{shown.value && scenario === "default" ? (
					<>
						<label for="up">Photos</label>
						<IFileUpload
							id="up"
							name="docs"
							multiple={multiple}
							accept={accept}
							capture={capture}
							maxSize={limit.value}
							maxFiles={maxFiles}
							required={required}
							readonly={isReadonly.value}
							disabled={isDisabled.value}
							ariaInvalid={invalid}
							size={size}
							locale={locale}
							labels={labels}
							ariaDescribedby={describedby}
							v-model:files={files.value}
							onRemove={(id: string) => hear("remove", id)}
							onCancel={(id: string) => hear("cancel", id)}
							onRetry={(id: string) => hear("retry", id)}
						/>
					</>
				) : null}
				{scenario === "headless" ? (
					<IFileUploadBase
						id="up"
						name="docs"
						ariaLabel="Photos"
						multiple={multiple}
						maxSize={maxSize}
						v-model:files={files.value}
					/>
				) : null}
				{scenario === "field" ? (
					<IField
						id="up"
						label="Photos"
						hint="PDF, up to 5 MB."
						error={error}
						required={required}
						size="lg"
					>
						{{
							default: (control) => (
								<IFileUpload
									id={control.id}
									name="docs"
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
				) : null}
				{scenario === "custom" ? (
					<IFileUpload
						id="up"
						ariaLabel="Photos"
						class="mine"
						data-testid="own"
						title="Hi"
						color="dark"
						variant="soft"
					>
						{{ icon: () => <svg data-testid="icon" viewBox="0 0 24 24" /> }}
					</IFileUpload>
				) : null}
				{scenario === "unbound" ? (
					<IFileUpload id="up" name="docs" ariaLabel="Photos" multiple={true} />
				) : null}
				{scenario === "wrong" ? (
					<IFileUpload id="up" maxFiles={3} v-model:files={files.value} />
				) : null}
				<button id="send" type="submit">
					Send
				</button>
			</form>
			{scenario === "dialog" ? (
				<IDialog
					id="dialog"
					title="Attach"
					open={isOpen.value}
					onClose={() => {
						isOpen.value = false;
					}}
				>
					<IFileUpload
						id="up"
						name="docs"
						ariaLabel="Photos"
						multiple={true}
						v-model:files={files.value}
					/>
				</IDialog>
			) : null}
			<p id="hint">Text files only.</p>
			<button
				id="late"
				type="button"
				onClick={() => {
					limit.value = lateMaxSize ?? limit.value;
					isReadonly.value = lateReadonly ?? isReadonly.value;
					isDisabled.value = lateDisabled ?? isDisabled.value;
				}}
			>
				Late
			</button>
			<button
				id="early"
				type="button"
				onClick={() => {
					isReadonly.value = readonly;
					isDisabled.value = disabled;
				}}
			>
				Early
			</button>
			<button
				id="step"
				type="button"
				onClick={() => {
					shown.value = !shown.value;
				}}
			>
				Step
			</button>
			<button
				id="keep"
				type="button"
				onClick={() => {
					kept.value = files.value;
				}}
			>
				Keep
			</button>
			<button
				id="undo"
				type="button"
				onClick={() => {
					files.value = kept.value;
				}}
			>
				Undo
			</button>
			<button
				id="clear"
				type="button"
				onClick={() => {
					files.value = [];
				}}
			>
				Clear
			</button>
			<input id="patch-data" aria-label="Changes" />
			<button
				id="patch"
				type="button"
				onClick={() => {
					files.value = patched(files.value);
				}}
			>
				Patch
			</button>
			<output id="files">{show(files.value)}</output>
			<output id="log">{log.value.join(" ")}</output>
		</div>
	);
}
