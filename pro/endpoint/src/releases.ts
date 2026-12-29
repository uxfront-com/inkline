/**
 * Which version of an item a key gets. A key covers every version uploaded before its year of updates
 * ended, and keeps them for good. Nothing here reads a request, a bucket or a clock.
 */

/** One version of a framework's package, as `r/<framework>/releases.json` lists it. */
export interface Release {
	/** The version of `@inkline-pro/<framework>` the items go with. */
	version: string;
	/** When it was uploaded, as an ISO date. */
	uploadedAt: string;
	/** The names of its items. */
	items: Array<string>;
}

export type Choice =
	/** The key gets this version. */
	| { kind: "serve"; version: string }
	/**
	 * The key's updates ended before the version it asks for, or before any version with the item.
	 * `newest` is the newest version it covers that has the item, when there's one.
	 */
	| { kind: "ended"; updatesUntil: string; newest: string | undefined }
	/** No such version has the item. `newest` is the newest one the key covers that does. */
	| { kind: "unknownVersion"; newest: string };

/** What a release's version looks like, like `1.2.0` or `2.0.0-beta.1`. `inkline` takes no other. */
const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-([a-z]+)\.(\d+))?$/;

export function isVersion(version: string): boolean {
	return VERSION.test(version);
}

/** A negative number when `a` is the older version, and a positive one when it's the newer. */
export function compareVersions(a: string, b: string): number {
	const [, ...partsA] = VERSION.exec(a) ?? [];
	const [, ...partsB] = VERSION.exec(b) ?? [];
	for (const index of [0, 1, 2]) {
		const difference = Number(partsA[index]) - Number(partsB[index]);
		if (difference !== 0) {
			return difference;
		}
	}
	const [tagA, tagB] = [partsA[3], partsB[3]];
	if (tagA === undefined || tagB === undefined) {
		// A release is newer than its own pre-releases.
		return Number(tagA === undefined) - Number(tagB === undefined);
	}
	return tagA === tagB ? Number(partsA[4]) - Number(partsB[4]) : tagA < tagB ? -1 : 1;
}

/**
 * The list in `releases.json`, or none when there's no file yet. It throws on anything else, so a
 * broken list reads as files that can't be read, and never as an item that doesn't exist.
 */
export function readReleases(list: unknown): Array<Release> {
	if (list === undefined) {
		return [];
	}
	const isRelease = (release: Partial<Release> | null): release is Release =>
		typeof release?.version === "string" &&
		typeof release.uploadedAt === "string" &&
		Array.isArray(release.items);
	if (!Array.isArray(list) || !list.every(isRelease)) {
		throw new TypeError("releases.json isn't a list of releases");
	}
	return list;
}

/** Whether any version has an item of this name. */
export function hasItem(releases: Array<Release>, name: string): boolean {
	return releases.some(({ items }) => items.includes(name));
}

/** The day a key's year of updates ends, in milliseconds since 1970. */
function updatesEnd(createdAt: number): number {
	const end = new Date(createdAt);
	end.setUTCFullYear(end.getUTCFullYear() + 1);
	return end.getTime();
}

function newestOf(releases: Array<Release>): string | undefined {
	return releases
		.map(({ version }) => version)
		.sort(compareVersions)
		.at(-1);
}

/**
 * The version of the item `name` that a key made at `createdAt` gets: the one it asks for, or the
 * newest it covers when it asks for none.
 */
export function chooseRelease(
	releases: Array<Release>,
	name: string,
	asked: string | undefined,
	createdAt: number,
): Choice {
	const end = updatesEnd(createdAt);
	const covered = releases.filter(({ uploadedAt }) => Date.parse(uploadedAt) <= end);
	const newest = newestOf(covered.filter(({ items }) => items.includes(name)));
	const ended: Choice = {
		kind: "ended",
		updatesUntil: new Date(end).toISOString().slice(0, "2027-12-29".length),
		newest,
	};
	if (asked === undefined) {
		return newest === undefined ? ended : { kind: "serve", version: newest };
	}
	const wanted = releases.find(({ version, items }) => version === asked && items.includes(name));
	if (!wanted) {
		return newest === undefined ? ended : { kind: "unknownVersion", newest };
	}
	return covered.includes(wanted) ? { kind: "serve", version: asked } : ended;
}
