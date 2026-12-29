import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IFileUpload from "../styled/IFileUpload.uf.tsx";
import type { FileUploadItem } from "../types.ts";
import { beach } from "./pictures";

import "./FileUploadAnatomy.css";

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`. Each
// marker is beside its part, measured from the top of the area, and `FileUploadAnatomy.css` moves the
// area's on a narrow screen, where the hint goes under the button.
/**
 * The parts of a large File Upload, with a file on its way, one that failed and one that's there.
 *
 * 1. **Area** — Where people drop files. A press anywhere on it opens the picker.
 * 2. **Icon** — A picture of what the area is for, hidden from assistive technologies. The `icon` slot takes your own.
 * 3. **Choose** — The Button that opens the picker. Its name has the field's label after its own words.
 * 4. **Hint** — The words about dropping, beside the button. A touch screen hides them.
 * 5. **Item** — One file in the list, with everything about it.
 * 6. **Preview** — A small picture of the file, when you give it one.
 * 7. **Name** — The file's name, or a link to the file when it has an `href`. It wraps, and is never cut.
 * 8. **Size** — How big the file is, in the language of `locale`.
 * 9. **Progress** — How far the upload is. It's the Progress.
 * 10. **Remove** — The Button that takes the file out. While the file uploads, it cancels it.
 * 11. **Error** — What went wrong with this file, in words.
 * 12. **Retry** — The Button that tries a failed file again.
 * 13. **Status** — "Uploaded", once the file is there.
 *
 * @requires interactivity
 * @category Components/Forms/File Upload
 */
export default function FileUploadAnatomy() {
	const files = ref<Array<FileUploadItem>>([
		{
			id: "beach",
			name: "beach.jpg",
			size: 2_400_000,
			image: beach,
			status: "uploading",
			progress: 60,
		},
		{
			id: "forest",
			name: "forest.jpg",
			size: 3_100_000,
			status: "error",
			error: "The connection was lost",
		},
		{ id: "city", name: "city.jpg", size: 1_800_000, status: "done" },
	]);

	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[32rem] _max-width:[100%] _padding-top:[2.25rem] _padding-bottom:[0.25rem] _padding-x:[2.25rem] _font-size:md"
		>
			<div class="file-upload-anatomy-stage _position:relative">
				<IFileUpload
					id="anatomy"
					ariaLabel="Photos"
					class="file-upload-anatomy"
					size="lg"
					multiple={true}
					v-model:files={files.value}
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[2.5rem] _inset-inline-start:[-1.75rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					1
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[-1.75rem] _inset-inline-start:[4.3125rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					2
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[-1.75rem] _inset-inline-start:[9.6875rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					3
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[-1.75rem] _inset-inline-start:[18.5rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					4
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[8.625rem] _inset-inline-start:[-1.75rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					5
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[6.875rem] _inset-inline-start:[0.125rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					6
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[7.5rem] _inset-inline-start:[9.25rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					7
				</span>
				<span
					aria-hidden="true"
					data-anatomy="8"
					class="_position:absolute _top:[8.8125rem] _inset-inline-start:[7.4375rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					8
				</span>
				<span
					aria-hidden="true"
					data-anatomy="9"
					class="_position:absolute _top:[10rem] _inset-inline-end:[4.25rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					9
				</span>
				<span
					aria-hidden="true"
					data-anatomy="10"
					class="_position:absolute _top:[7.875rem] _inset-inline-end:[-1.75rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					10
				</span>
				<span
					aria-hidden="true"
					data-anatomy="11"
					class="_position:absolute _top:[15.5rem] _inset-inline-start:[11rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					11
				</span>
				<span
					aria-hidden="true"
					data-anatomy="12"
					class="_position:absolute _top:[17.625rem] _inset-inline-start:[10.8125rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					12
				</span>
				<span
					aria-hidden="true"
					data-anatomy="13"
					class="_position:absolute _top:[23.8125rem] _inset-inline-start:[5rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
				>
					13
				</span>
			</div>
		</div>
	);
}
