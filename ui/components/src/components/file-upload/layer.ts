/**
 * What the File Upload does in the page, with no framework in it: the native input, drops and pastes,
 * focus, and what's announced and when. Only `IFileUploadBase` imports it, and only from its hooks,
 * since Astro's package leaves the announcer out.
 */
import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { fileOf } from "./files";
import { failure, isUploading, summary } from "./state";
import type { Picked } from "./state.ts";
import type { FileUploadItem, FileUploadLabels } from "./types.ts";

/** How long failures and finished files gather, in milliseconds, so twenty that end together are one message. */
const GATHER = 1000;

interface Upload {
	/** The files as they last were, with the words to say about them. */
	files: Array<FileUploadItem>;
	words: FileUploadLabels;
	locale: string;
	/** The status each file last had. */
	statuses: Map<string, FileUploadItem["status"]>;
	/** The files with news that nobody has heard yet. */
	unheard: Set<string>;
	timer: ReturnType<typeof setTimeout> | undefined;
	/** The file people are trying again, until its "Try again" goes away. */
	retried: string | undefined;
}
const uploads = new WeakMap<Element, Upload>();

const statusesOf = (files: Array<FileUploadItem>) =>
	new Map(files.map((item) => [item.id, item.status]));

/** The native input, which holds the files a form sends. */
export const inputOf = (root: HTMLElement) =>
	root.querySelector('input[data-slot="control"]') as HTMLInputElement;
const part = (within: Element, slot: string) =>
	within.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
const rowsOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-file]")];

/** Whether it's disabled, also by a `<fieldset>` around it. */
export const isOff = (root: HTMLElement) => inputOf(root).matches(":disabled");

/** Takes over from the native input, which the button now stands in front of. */
export function connectUpload(
	root: HTMLElement,
	files: Array<FileUploadItem>,
	words: FileUploadLabels,
	locale: string,
): void {
	uploads.set(root, {
		files,
		words,
		locale,
		statuses: statusesOf(files),
		unheard: new Set(),
		timer: undefined,
		retried: undefined,
	});
	prepareAnnouncer(root);
	inputOf(root).hidden = true;
}

export function disconnectUpload(root: HTMLElement): void {
	clearTimeout(uploads.get(root)?.timer);
	uploads.delete(root);
	releaseAnnouncer(root);
}

export const say = (root: HTMLElement, text: string) => announce(root, text);

/** Puts the files people added in the native input, so a plain form sends just those, in the list's order. */
export function fillInput(root: HTMLElement, files: Array<FileUploadItem>): void {
	const input = inputOf(root);
	const wanted = files.flatMap((item) => fileOf(item.id) ?? []);
	const held = [...(input.files ?? [])];
	if (held.length === wanted.length && held.every((file, index) => file === wanted[index])) {
		return;
	}
	const data = new DataTransfer();
	for (const file of wanted) {
		data.items.add(file);
	}
	input.files = data.files;
}

/** What the browser's own picker put in the native input. */
export const pickedIn = (root: HTMLElement): Picked => ({
	files: [...(inputOf(root).files ?? [])],
	folders: [],
});

const hasFiles = (data: DataTransfer | null): data is DataTransfer =>
	!!data?.types.includes("Files");

/** What a drop or a paste holds, or nothing when it holds no files, like dragged text. */
export function pickedFrom(data: DataTransfer | null): Picked | undefined {
	if (!hasFiles(data)) {
		return undefined;
	}
	const picked: Picked = { files: [], folders: [] };
	for (const item of data.items) {
		const entry = item.kind === "file" ? item.webkitGetAsEntry?.() : undefined;
		const file = item.getAsFile();
		if (entry?.isDirectory) {
			picked.folders.push(entry.name);
		} else if (file) {
			picked.files.push(file);
		}
	}
	return picked;
}

/** Says whether files are over it, and shows on the pointer whether it takes them. */
export function isOver(event: DragEvent, takes: boolean): boolean {
	if (!hasFiles(event.dataTransfer)) {
		return false;
	}
	// Without this, the browser opens the file in the tab.
	event.preventDefault();
	event.dataTransfer.dropEffect = takes ? "copy" : "none";
	return true;
}

/** Stops the browser from opening a file, unless something else on the page takes it. */
function stopStray(event: DragEvent): void {
	const takesDrops = (event.target as Element | null)?.closest?.(
		'input[type="file"], textarea, [contenteditable]',
	);
	if (!event.defaultPrevented && !takesDrops && hasFiles(event.dataTransfer)) {
		event.preventDefault();
		event.dataTransfer.dropEffect = "none";
	}
}

/** A file dropped beside it would open in the tab, and take what people typed with it. */
export function guardPage(root: HTMLElement, signal: AbortSignal): void {
	const page = root.ownerDocument.defaultView;
	page?.addEventListener("dragover", stopStray, { signal });
	page?.addEventListener("drop", stopStray, { signal });
}

/** Calls `restore` once the browser has emptied the input, unless the page stopped the reset by then. */
export function onFormReset(root: HTMLElement, restore: () => void, signal: AbortSignal): void {
	// On the document, since the form can be anywhere in it.
	root.ownerDocument.addEventListener(
		"reset",
		(event) => {
			setTimeout(() => {
				if (!signal.aborted && !event.defaultPrevented && event.target === inputOf(root).form) {
					restore();
				}
			});
		},
		{ signal },
	);
}

/** Opens the picker. Browsers allow it only in the task of a press or a key. */
export function openPicker(root: HTMLElement): void {
	if (isOff(root)) {
		return;
	}
	// Safari doesn't focus a button on a press, and a paste needs focus in here.
	part(root, "choose")?.focus({ preventScroll: true });
	inputOf(root).click();
}

/** What a press in the component was on: the area, or a file's button. */
export function pressedAt(target: EventTarget | null) {
	const element = target as Element | null;
	if (element?.closest('[data-slot="area"]')) {
		return { action: "choose", id: "" } as const;
	}
	const button = element?.closest<HTMLButtonElement>(
		'button[data-slot="retry"], button[data-slot="remove"]',
	);
	const id = button?.closest<HTMLElement>("[data-file]")?.dataset.file;
	return id === undefined
		? undefined
		: ({ action: button?.dataset.slot === "retry" ? "retry" : "remove", id } as const);
}

/** Two frames, by when every framework has drawn a change. */
export const drawn = (then: () => void) => {
	requestAnimationFrame(() => {
		requestAnimationFrame(then);
	});
};

/**
 * Moves focus to the file that took the place of the one that went, or the one before it, or the button
 * that chooses. It went with its row, and would fall to the top of the page.
 */
export function focusAfter(root: HTMLElement, index: number): void {
	const rows = rowsOf(root);
	const row = rows[index] ?? rows.at(-1);
	(row ? part(row, "remove") : part(root, "choose"))?.focus();
}

/** Remembers the file whose "Try again" was pressed, since the button goes as the upload starts. */
export function noteRetry(root: HTMLElement, id: string): void {
	const upload = uploads.get(root);
	if (upload) {
		upload.retried = id;
	}
}

function keepRetryFocus(root: HTMLElement, upload: Upload): void {
	const { retried, files } = upload;
	if (retried === undefined || files.find(({ id }) => id === retried)?.status === "error") {
		return;
	}
	upload.retried = undefined;
	const { activeElement, body } = root.ownerDocument;
	// Unless people have moved on.
	if (!activeElement || activeElement === body) {
		const row = rowsOf(root).find((element) => element.dataset.file === retried);
		if (row) {
			part(row, "remove")?.focus();
		}
	}
}

/** Counts files as they're added, so an upload that ends before the next draw is still heard. */
export function noteAdded(root: HTMLElement, files: Array<FileUploadItem>): void {
	files.forEach(({ id }) => uploads.get(root)?.statuses.set(id, undefined));
}

/** Settles the page with the list as it's now drawn: the form's files, focus and the news of each upload. */
export function settleFiles(
	root: HTMLElement,
	files: Array<FileUploadItem>,
	words: FileUploadLabels,
	locale: string,
): void {
	const upload = uploads.get(root);
	if (!upload) {
		return;
	}
	fillInput(root, files);
	for (const { id, status } of files) {
		// A file that comes back failed or finished is old news.
		if (upload.statuses.has(id) && upload.statuses.get(id) !== status) {
			if (status === "error" || status === "done") {
				upload.unheard.add(id);
			} else {
				upload.unheard.delete(id);
			}
		}
	}
	Object.assign(upload, { files, words, locale, statuses: statusesOf(files) });
	if (upload.unheard.size) {
		upload.timer ??= setTimeout(() => sayNews(root, upload), GATHER);
	}
	keepRetryFocus(root, upload);
}

/** Names what failed at once, and says what's finished when nothing is on its way. Never a percentage. */
function sayNews(root: HTMLElement, upload: Upload): void {
	upload.timer = undefined;
	const { files, words, locale, unheard } = upload;
	const news = files.filter(({ id }) => unheard.has(id));
	const failed = news.filter(({ status }) => status === "error");
	const [first] = failed;
	if (first && failed.length === 1) {
		say(root, failure(first, words));
	} else if (failed.length) {
		say(root, summary(namesOf(failed), words.failed, words.failedMany, locale));
	}
	failed.forEach(({ id }) => unheard.delete(id));
	if (files.some(isUploading)) {
		return;
	}
	const finished = news.filter(({ status }) => status === "done");
	if (finished.length) {
		say(root, summary(namesOf(finished), words.uploaded, words.uploadedMany, locale));
	}
	unheard.clear();
}

const namesOf = (files: Array<FileUploadItem>) => files.map(({ name }) => name);

/**
 * The id of the label that names the native input, for the name of the button in front of it, or `""`.
 * A label with no id gets one.
 */
export function labelIdOf(root: HTMLElement): string {
	const input = inputOf(root);
	const label = input.labels?.[0];
	if (!label) {
		return "";
	}
	label.id ||= `${input.id}-label`;
	return label.id;
}

/**
 * Focuses the button when the native input is the first control that stopped its form. The browser
 * can't point at a hidden one.
 */
export function focusInvalid(root: HTMLElement): void {
	const input = inputOf(root);
	const first = [...(input.form?.elements ?? [])].find((element) =>
		element.matches(":invalid:not(fieldset)"),
	);
	if (!first || first === input) {
		part(root, "choose")?.focus();
	}
}
