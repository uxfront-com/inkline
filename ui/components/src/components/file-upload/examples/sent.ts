import { fileOf } from "../files";
import type { FileUploadItem } from "../types.ts";

const list = (names: Array<string>) => names.filter(Boolean).join(", ") || "none";

/** What Save would tell the server: the files it keeps, the ones to delete and the new ones. */
export const summaryOf = (files: Array<FileUploadItem>, removed: Array<string>) =>
	[
		`Kept: ${list(files.map(({ id }) => (fileOf(id) ? "" : id)))}`,
		`Removed: ${list(removed)}`,
		`New: ${list(files.map(({ id, name }) => (fileOf(id) ? name : "")))}`,
	].join(". ");

/** The file a form sends as `name`, like "cv=cv.pdf, 240000 bytes". */
export function fileIn(form: HTMLFormElement, name: string) {
	const file = new FormData(form).get(name) as File;
	return `${name}=${file.name}, ${file.size} bytes`;
}
