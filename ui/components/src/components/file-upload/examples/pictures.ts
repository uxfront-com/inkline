import { fileOf } from "../files";

/** A small picture, drawn here so that no example makes a request. */
const picture = (sky: string, land: string) =>
	`data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="${sky}"/><circle cx="35" cy="13" r="5" fill="#fff"/><path d="M0 36 16 20l10 10 8-7 14 13v12H0z" fill="${land}"/></svg>`,
	)}`;

export const beach = picture("#7dd3fc", "#fcd34d");
export const forest = picture("#a7f3d0", "#047857");

/** The short side of a thumbnail, in pixels: twice a row's picture, for a sharp screen. */
const THUMBNAIL = 96;

/**
 * A small picture of a new file, light enough for a list of twenty. There's none for a file the browser
 * can't draw.
 */
export async function thumbnailOf(id: string): Promise<string | undefined> {
	const file = fileOf(id);
	if (!file) {
		return undefined;
	}
	try {
		const image = await createImageBitmap(file);
		const scale = THUMBNAIL / Math.min(image.width, image.height);
		const canvas = document.createElement("canvas");
		canvas.width = Math.round(image.width * scale);
		canvas.height = Math.round(image.height * scale);
		canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
		image.close();
		return canvas.toDataURL("image/webp", 0.8);
	} catch {
		return undefined;
	}
}
