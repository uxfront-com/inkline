import { fileOf } from "../files";
import type { FileUploadItem } from "../types.ts";

/** How far a file gets with each tick of the timer that stands in for the server, in percent. */
const STEP = 9;
/** Where the file that fails gets to. */
const FAILS_AT = 60;

/** The files, with each one in `ids` on its way. */
export const started = (files: Array<FileUploadItem>, ids: Array<string>): Array<FileUploadItem> =>
	files.map((item) =>
		ids.includes(item.id) ? { ...item, status: "uploading", progress: 0, error: undefined } : item,
	);

/** The files people added that aren't on their way yet. */
export const waiting = (files: Array<FileUploadItem>): Array<string> =>
	files.flatMap(({ id, status }) => (fileOf(id) && !status ? [id] : []));

/** The files a tick later. The one with the id `failing` fails on the way. */
export const advanced = (files: Array<FileUploadItem>, failing: string): Array<FileUploadItem> =>
	files.map((item): FileUploadItem => {
		if (item.status !== "uploading") {
			return item;
		}
		const progress = (item.progress ?? 0) + STEP;
		if (item.id === failing && progress >= FAILS_AT) {
			return { ...item, status: "error", error: "The connection was lost" };
		}
		return progress < 100
			? { ...item, progress }
			: { ...item, status: "done", progress: undefined };
	});
