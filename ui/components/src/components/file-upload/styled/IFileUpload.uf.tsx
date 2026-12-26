import { defineEmits, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { fileUploadRecipe } from "virtual:styleframe";

import IFileUploadBase from "../headless/IFileUploadBase.uf.tsx";
import type { FileUploadItem, FileUploadProps } from "../types.ts";
import { partClasses } from "./partClasses";

/**
 * The styled File Upload: the headless File Upload with the theme's recipes. People choose files with its
 * button, drop them on its area or paste them, and each file gets a row. It checks every file against
 * your limits, and says what it left out and why.
 *
 * `files` binds the list, which is plain data. A form sends the files people added under `name`, or your
 * app sends each one, with `fileOf(id)` for the browser's `File`, and sets its `status` and `progress`.
 * Every attribute the File Upload doesn't declare, its `class` and `style` included, lands on the root,
 * which mirrors `size` as `data-size`, and has `data-readonly` and `data-dragging`.
 */
export default function IFileUpload({
	id,
	name,
	form,
	accept,
	multiple = false,
	maxSize,
	maxFiles,
	capture,
	locale = "en-US",
	required = false,
	disabled = false,
	readonly = false,
	color = "neutral",
	variant,
	size = "md",
	ariaLabel,
	ariaLabelledby,
	ariaDescribedby,
	ariaInvalid = false,
	labels,
}: FileUploadProps) {
	/** The files, in order: the ones people added, and the ones already on your server. */
	const files = defineModel<Array<FileUploadItem>>("files", { default: [] });
	const emit = defineEmits<{
		/** People removed a file, or a new one took its place. Delete it from your server once they save. */
		remove: [id: string];
		/** The same, for a file that was uploading, so stop sending it. */
		cancel: [id: string];
		/** People pressed "Try again" on a file that failed. */
		retry: [id: string];
	}>();
	const slots = defineSlots<{
		/** The icon in the area. */
		icon?(): Element;
	}>();

	return (
		<IFileUploadBase
			class={fileUploadRecipe({ color, variant, size })}
			classes={partClasses(color, size)}
			id={id}
			name={name}
			form={form}
			accept={accept}
			multiple={multiple}
			maxSize={maxSize}
			maxFiles={maxFiles}
			capture={capture}
			locale={locale}
			required={required}
			disabled={disabled}
			readonly={readonly}
			size={size}
			ariaLabel={ariaLabel}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			ariaInvalid={ariaInvalid}
			labels={labels}
			v-model:files={files.value}
			onRemove={(file: string) => emit("remove", file)}
			onCancel={(file: string) => emit("cancel", file)}
			onRetry={(file: string) => emit("retry", file)}
		>
			{{ icon: slots.icon }}
		</IFileUploadBase>
	);
}
