import type { ButtonRecipeProps, FileUploadRecipeProps } from "../../recipes.ts";

/** One file in the list. It's plain data: `fileOf(id)` has the browser's `File` for one people added. */
export interface FileUploadItem {
	/** Unique in the list. The File Upload makes one for a file people add, and a file on your server has your own. */
	id: string;
	name: string;
	/** In bytes. */
	size?: number;
	/** Where the file is, which makes its name a link. */
	href?: string;
	/** The URL of a small picture of it, drawn before its name. */
	image?: string;
	/** How its upload is going, which your app sets. Without one, the file waits for its form. */
	status?: "uploading" | "done" | "error";
	/** How much is sent, from 0 to 100. Leave it out while nobody knows. */
	progress?: number;
	/** What went wrong, with the `error` status, like "The connection was lost". */
	error?: string;
}

/**
 * The File Upload's words, in the language of `locale`. A name in braces is where a value goes. Each
 * default is in quotes, and the ones for a File Upload that takes one file are in brackets.
 */
export interface FileUploadLabels {
	/** The button. "Choose files" by default ("Choose file"). */
	choose: string;
	/** The words beside the button, about dropping files. "or drop them here" by default ("or drop it here"). */
	drop: string;
	/** Names the list. "Files" by default. */
	list: string;
	/** Names the button that takes a file out. "Remove {name}" by default. */
	remove: string;
	/** Names the same button while the file uploads. "Cancel {name}" by default. */
	cancel: string;
	/** The button on a file that failed. "Try again: {name}" by default. */
	retry: string;
	/** Names a file's bar. "Uploading {name}" by default. */
	uploading: string;
	/** What a file says once it's sent. "Uploaded" by default. */
	done: string;
	/** Announced for one new file. "{name} added" by default. */
	added: string;
	/** Announced for more. "{count} files added" by default. */
	addedMany: string;
	/** Announced as a file goes. "{name} removed" by default. */
	removed: string;
	/** Announced once a file is sent. "{name} uploaded" by default. */
	uploaded: string;
	/** Announced for files that end together. "{count} files uploaded" by default. */
	uploadedMany: string;
	/** Announced for a file that failed. "{name} failed: {error}" by default. */
	failed: string;
	/** Announced for files that failed together. "{count} files failed: {names}" by default. */
	failedMany: string;
	/** What `image/*` is called in an error. "image" by default. */
	image: string;
	/** What `video/*` is called in an error. "video" by default. */
	video: string;
	/** What `audio/*` is called in an error. "audio" by default. */
	audio: string;
	/** The error for types that `accept` leaves out. "Not added, since only {limit} files are allowed: {names}" by default. */
	wrongType: string;
	/** The error for files over `maxSize`. "Not added, since the limit is {limit}: {names}" by default. */
	tooBig: string;
	/** The error for files past `maxFiles`. "Not added, since you can add up to {limit}: {names}" by default. */
	tooMany: string;
	/** The error for a dropped folder. "Not added, since folders aren't allowed: {names}" by default. */
	folder: string;
	/** What an empty, required one says as it stops its form. "Choose a file" by default. */
	required: string;
}

/** What both File Uploads take. */
interface FileUploadSharedProps extends Pick<FileUploadRecipeProps, "size"> {
	/** The native input's id, which a `<label for>` points at. The other parts' ids start with it. */
	id: string;
	/** The form sends the files people added under this name. Leave it out when your app sends them. */
	name?: string;
	/** The id of the form it belongs to, when it isn't inside it. */
	form?: string;
	/** The types it takes, as in HTML, like `.pdf,image/*`. Drops and pastes are checked too. */
	accept?: string;
	/** Takes any number of files. Without it, a new file takes the old one's place. */
	multiple?: boolean;
	/** The largest file it takes, in bytes. */
	maxSize?: number;
	/** How many files the list can hold, with `multiple`. */
	maxFiles?: number;
	/** Opens a phone's camera in place of its picker: the front one with `user`, the back one with `environment`. */
	capture?: "user" | "environment";
	/** The language of the sizes, the counts and the lists of names. */
	locale?: string;
	/** Its form can't be sent without a file. One that's already on the server counts. */
	required?: boolean;
	disabled?: boolean;
	/** People can see the files and not change them. Its form still sends the new ones. */
	readonly?: boolean;
	/** Names it when there's no visible label. The button's name starts with its own words. */
	ariaLabel?: string;
	/** The id of a visible label that isn't a `<label for>`. */
	ariaLabelledby?: string;
	/** The ids of what describes it, like a hint. Its own message comes after them. */
	ariaDescribedby?: string;
	/** Marks it as wrong for a reason only the page knows, like a file its server refused. */
	ariaInvalid?: boolean;
	/** Its words, for any language but English. Each one left out stays in English. */
	labels?: Partial<FileUploadLabels>;
}

/** The classes of the headless File Upload's own Buttons and Progress. Its root takes `class` itself. */
export interface FileUploadClasses {
	/** The Button that opens the picker. */
	choose?: string;
	/** "Try again", on a file that failed. */
	retry?: string;
	/** The Button that takes a file out. */
	remove?: string;
	/** The Progress of a file that's uploading. */
	progress?: string;
	/** The fill inside it. */
	indicator?: string;
}

export interface FileUploadBaseProps extends FileUploadSharedProps {
	/** A class for each part of it that takes one. */
	classes?: FileUploadClasses;
}

export interface FileUploadProps
	extends FileUploadSharedProps, Pick<FileUploadRecipeProps, "color" | "variant"> {}

export type FileUploadSize = NonNullable<FileUploadRecipeProps["size"]>;
export type FileUploadButtonSize = NonNullable<ButtonRecipeProps["size"]>;
