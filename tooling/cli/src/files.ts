/** The files of the items, against the copies the project has. */
import fs from "node:fs";
import nodePath from "node:path";

import { fail } from "./fail.ts";
import type { ItemFile, Release } from "./items.ts";

export interface Copy {
	/** Where the file lands. */
	destination: string;
	/** The same from the project's folder, for the messages. */
	label: string;
	/** The name of the first item that carries it. */
	item: string;
	/** Where that item comes from, as the messages name it, like `@inkline/vue 0.4.0`. */
	source: string;
	/** What the item has. */
	content: string;
	/** What the project has, when the file is there. */
	current: string | undefined;
}

/** Where copies go: each to its target in the project, or under the folder `--path` names. */
export interface Place {
	project: string;
	/** An absolute folder. */
	path: string | undefined;
}

/**
 * Each file of the items and the project's copy of it. A file two items share comes once, from the
 * first release that has it.
 */
export function readCopies(releases: Array<Release>, place: Place): Array<Copy> {
	const copies = new Map<string, Copy>();
	for (const { label: source, items } of releases) {
		for (const { item, file } of items.flatMap(({ name, files }) =>
			files.map((file) => ({ item: name, file })),
		)) {
			const destination = destinationOf(file, place);
			if (!copies.has(destination)) {
				copies.set(destination, {
					destination,
					label: nodePath.relative(place.project, destination),
					item,
					source,
					content: file.content,
					current: readCurrent(destination),
				});
			}
		}
	}
	return [...copies.values()];
}

/** Where a file lands. It fails outside the project. `path` is Node's, or a test's `path.win32`. */
export function destinationOf(
	file: Pick<ItemFile, "path" | "target">,
	place: Place,
	path: nodePath.PlatformPath = nodePath,
): string {
	const destination =
		place.path === undefined
			? path.resolve(place.project, file.target)
			: path.resolve(place.path, file.path);
	const fromProject = path.relative(place.project, destination);
	// On Windows, the relative path to another drive is an absolute one.
	if (
		fromProject === "" ||
		fromProject === ".." ||
		fromProject.startsWith(`..${path.sep}`) ||
		path.isAbsolute(fromProject)
	) {
		fail(`${destination} is outside the project, ${place.project}.`);
	}
	return destination;
}

/** Whether two files hold the same lines. Git on Windows can check a file out with CRLF. */
export function isSame(a: string, b: string): boolean {
	return withLf(a) === withLf(b);
}

export function withLf(content: string): string {
	return content.replaceAll("\r\n", "\n");
}

function readCurrent(file: string): string | undefined {
	try {
		return fs.readFileSync(file, "utf8");
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") {
			return undefined;
		}
		return fail(`can't read ${file}: ${(error as Error).message}`);
	}
}
