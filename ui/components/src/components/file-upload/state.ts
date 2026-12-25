// What a File Upload shows, takes and says, worked out from its props and its files, with no DOM in it.
// The checks and their words are the Open Components reference's own, so fix one there too.
import type {
	FileUploadButtonSize,
	FileUploadItem,
	FileUploadLabels,
	FileUploadSize,
} from "./types.ts";

const WORDS: FileUploadLabels = {
	choose: "Choose files",
	drop: "or drop them here",
	list: "Files",
	remove: "Remove {name}",
	cancel: "Cancel {name}",
	retry: "Try again: {name}",
	uploading: "Uploading {name}",
	done: "Uploaded",
	added: "{name} added",
	addedMany: "{count} files added",
	removed: "{name} removed",
	uploaded: "{name} uploaded",
	uploadedMany: "{count} files uploaded",
	failed: "{name} failed: {error}",
	failedMany: "{count} files failed: {names}",
	image: "image",
	video: "video",
	audio: "audio",
	wrongType: "Not added, since only {limit} files are allowed: {names}",
	tooBig: "Not added, since the limit is {limit}: {names}",
	tooMany: "Not added, since you can add up to {limit}: {names}",
	folder: "Not added, since folders aren't allowed: {names}",
	required: "Choose a file",
};
const WORDS_FOR_ONE: FileUploadLabels = {
	...WORDS,
	choose: "Choose file",
	drop: "or drop it here",
};

/** The words in use: the app's own, and English for the rest. */
export const labelsFor = (
	labels: Partial<FileUploadLabels> | undefined,
	multiple: boolean,
): FileUploadLabels => ({ ...(multiple ? WORDS : WORDS_FOR_ONE), ...labels });

/** Puts values where a sentence has `{name}`, `{names}`, `{count}`, `{limit}` or `{error}`. */
export const fill = (sentence: string, values: Record<string, string>) =>
	sentence.replaceAll(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);

const count = (value: number, locale: string) => new Intl.NumberFormat(locale).format(value);
const listOf = (names: Iterable<string>, locale: string) =>
	new Intl.ListFormat(locale).format(names);

/** "a.txt added" for one file, and "3 files added" for more. */
export function summary(names: Array<string>, one: string, many: string, locale: string): string {
	const [name = ""] = names;
	return names.length === 1
		? fill(one, { name })
		: fill(many, { count: count(names.length, locale), names: listOf(names, locale) });
}

/** What's said about one file that failed. An error the app left out leaves no colon behind. */
export const failure = ({ name, error = "" }: FileUploadItem, words: FileUploadLabels) =>
	fill(words.failed, { name, error }).replace(/[\s:：]+$/, "");

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"];

/**
 * A size in words, like "4.2 MB", in the units phones and macOS use. Beside a limit it takes two
 * decimals: a limit rounds down and a file over it rounds up, so the two never read the same.
 */
export function sizeText(
	bytes: number,
	locale: string,
	rounding: "round" | "floor" | "ceil" = "round",
): string {
	const digits = rounding === "round" ? 1 : 2;
	const inUnit = (step: number) =>
		Math[rounding]((bytes * 10 ** digits) / 1000 ** step) / 10 ** digits;
	let step = 0;
	while (step < UNITS.length - 1 && inUnit(step) >= 1000) {
		step += 1;
	}
	return new Intl.NumberFormat(locale, {
		style: "unit",
		unit: UNITS[step],
		unitDisplay: step ? "short" : "long",
		maximumFractionDigits: digits,
	}).format(inUnit(step));
}

const tokensOf = (accept: string) =>
	accept
		.split(",")
		.map((token) => token.trim().toLowerCase())
		.filter(Boolean);

/**
 * Whether `accept` takes a file. A drop and a paste never go through the picker, and people can turn its
 * filter off. When the browser can't tell a file's type and `accept` lists only types, the file goes
 * through, for the server to check.
 */
export function accepts(file: { name: string; type: string }, accept = ""): boolean {
	const tokens = tokensOf(accept);
	const name = file.name.toLowerCase();
	const type = file.type.toLowerCase();
	const takes = (token: string) => {
		if (token.startsWith(".")) {
			return name.endsWith(token);
		}
		return (
			token === "*/*" ||
			(token.endsWith("/*") ? type.startsWith(token.slice(0, -1)) : type === token)
		);
	};
	return (
		!tokens.length ||
		tokens.some(takes) ||
		(!type && !tokens.some((token) => token.startsWith(".")))
	);
}

/** What `accept` takes, in words, like "PDF and image". A type with no short name stays as it's written. */
export function acceptText(accept: string, words: FileUploadLabels, locale: string): string {
	const names = tokensOf(accept).map((token) => {
		const [kind = "", subtype = ""] = token.split("/");
		if (subtype === "*" && (kind === "image" || kind === "video" || kind === "audio")) {
			return words[kind];
		}
		const extension = token.startsWith(".");
		const short =
			token === "text/plain" ? "txt" : extension ? token.slice(1) : subtype.replace("+xml", "");
		return extension || /^[\w.]{1,5}$/.test(short) ? short.toUpperCase() : token;
	});
	return listOf(new Set(names), locale);
}

export interface Limits {
	accept: string | undefined;
	/** In bytes. */
	maxSize: number | undefined;
	/** How many files there can be in all. */
	maxFiles: number;
	/** How many more files there's room for. */
	room: number;
}

/** What people chose, dropped or pasted. A folder comes as a file that can't be read, so only its name is kept. */
export interface Picked {
	files: Array<File>;
	folders: Array<string>;
}

/** Sorts what people picked into the files that fit, and one error for each limit the others broke. */
export function checkFiles(
	{ files, folders }: Picked,
	{ accept, maxSize = Infinity, maxFiles, room }: Limits,
	words: FileUploadLabels,
	locale: string,
) {
	const fitting: Array<File> = [];
	const wrongType: Array<string> = [];
	const tooBig: Array<string> = [];
	const tooMany: Array<string> = [];
	for (const file of files) {
		if (!accepts(file, accept)) {
			wrongType.push(file.name);
		} else if (file.size > maxSize) {
			tooBig.push(`${file.name} (${sizeText(file.size, locale, "ceil")})`);
		} else if (fitting.length >= room) {
			tooMany.push(file.name);
		} else {
			fitting.push(file);
		}
	}
	const errorOf = (sentence: string, names: Array<string>, limit = () => "") =>
		names.length ? [fill(sentence, { names: listOf(names, locale), limit: limit() })] : [];
	const errors = [
		...errorOf(words.folder, folders),
		...errorOf(words.wrongType, wrongType, () => acceptText(accept ?? "", words, locale)),
		...errorOf(words.tooBig, tooBig, () => sizeText(maxSize, locale, "floor")),
		...errorOf(words.tooMany, tooMany, () => count(maxFiles, locale)),
	];
	return { fitting, errors };
}

export const isUploading = (item: FileUploadItem) => item.status === "uploading";

/** Changes whenever a file comes, goes, moves or gets another status, and not with its progress. */
export const keyOf = (files: Array<FileUploadItem>) =>
	files.map(({ id, status }) => `${id} ${status}`).join("\n");

export const copyOf = (files: Array<FileUploadItem>) => files.map((item) => ({ ...item }));

export const joinIds = (...ids: Array<string | undefined>) =>
	ids.filter(Boolean).join(" ") || undefined;

/** A file as its row draws it. */
export interface FileRow {
	/** The file's id, with a number after one that's there twice, since some frameworks stop at that. */
	key: string;
	item: FileUploadItem;
	size: string | undefined;
	isUploading: boolean;
	/** What went wrong, in words, also when the app gave no reason. */
	error: string | undefined;
	uploadingLabel: string;
	retryLabel: string;
	removeLabel: string;
}

export function fileRows(
	files: Array<FileUploadItem>,
	words: FileUploadLabels,
	locale: string,
): Array<FileRow> {
	const seen = new Map<string, number>();
	return files.map((item) => {
		const { id, name, size, status, error } = item;
		const before = seen.get(id) ?? 0;
		seen.set(id, before + 1);
		return {
			key: before ? `${id} ${before}` : id,
			item,
			size: size === undefined ? undefined : sizeText(size, locale),
			isUploading: isUploading(item),
			error: status === "error" ? error || failure(item, words) : undefined,
			uploadingLabel: fill(words.uploading, { name }),
			retryLabel: fill(words.retry, { name }),
			removeLabel: fill(isUploading(item) ? words.cancel : words.remove, { name }),
		};
	});
}

/** The Buttons in a row are a step smaller than the one in the area. */
const ROW_SIZES: Record<FileUploadSize, FileUploadButtonSize> = {
	xs: "xs",
	sm: "xs",
	md: "sm",
	lg: "sm",
	xl: "md",
};
export const rowSize = (size: FileUploadSize) => ROW_SIZES[size];

/** What's wrong with the list, for a warning in development. */
export function listProblems(files: Array<FileUploadItem>): Array<string> {
	const ids = files.map(({ id }) => id);
	const twice = ids.find((id, index) => ids.indexOf(id) !== index);
	return twice === undefined
		? []
		: [
				`has two files with the id "${twice}": give each file on your server an id of its own that doesn't start with "added-".`,
			];
}

/** What's wrong with how it's used, for a warning in development. */
export const usageProblems = (
	isNamed: boolean,
	multiple: boolean,
	maxFiles: number | undefined,
): Array<string> => [
	...(isNamed ? [] : ["has no name: give it a <label for>, put it in a Field, or set ariaLabel."]),
	...(maxFiles === undefined || multiple
		? []
		: [`has a maxFiles of ${maxFiles} and takes one file: set multiple too.`]),
];
