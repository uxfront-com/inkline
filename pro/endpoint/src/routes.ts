/**
 * The endpoint's one route, and what it says when it refuses. `/r/<framework>/<name>.json` serves an
 * item from the version the key gets, or from the one `?version=` asks for.
 */
import type { KeyAnswer, KeySource } from "./keys.ts";
import type { Release } from "./releases.ts";
import { chooseRelease, hasItem, readReleases } from "./releases.ts";

/** The part of the R2 bucket the route reads. */
export interface Files {
	get(path: string): Promise<StoredFile | null>;
}

interface StoredFile {
	body: ReadableStream;
	json<T>(): Promise<T>;
}

/** The key is part of the request, so no cache may keep an answer for the next one. */
const HEADERS = { "cache-control": "private, no-store" };
const METHODS = ["GET", "HEAD"];
const FRAMEWORK = "[a-z]+";
const NAME = "[a-z][a-z0-9-]*";
const ITEM = new RegExp(`^/r/(${FRAMEWORK})/(${NAME})\\.json$`);
const VERSION_PARAMETER = "version";

/** Whether the route can serve an item of this framework and name. */
export function isServed(framework: string, name: string): boolean {
	return ITEM.test(`/r/${framework}/${name}.json`);
}

/** Where the bucket lists a framework's versions. */
export function releasesPath(framework: string): string {
	return `r/${framework}/releases.json`;
}

/** Where the bucket keeps one version of an item. */
export function itemPath(framework: string, version: string, name: string): string {
	return `r/${framework}/${version}/${name}.json`;
}

const STATUS = {
	unauthorized: 401,
	forbidden: 403,
	notFound: 404,
	method: 405,
	conflict: 409,
	unavailable: 503,
};

/** A refusal's status, its message and the fields `inkline` reads beside it. */
interface Refusal {
	status: number;
	message: string;
	updatesUntil?: string;
	newest?: string;
}

const REFUSALS = {
	missing: {
		status: STATUS.unauthorized,
		message:
			"This needs an Inkline Pro license key. Set INKLINE_PRO_KEY to yours, and run this again.",
	},
	invalid: {
		status: STATUS.unauthorized,
		message:
			"This license key was refused: it's mistyped, expired or revoked. Check INKLINE_PRO_KEY, and run this again.",
	},
	notFound: {
		status: STATUS.notFound,
		message: "Inkline Pro has nothing at this address. Check the name for typos.",
	},
	method: {
		status: STATUS.method,
		message: "Inkline Pro only serves files. Use GET.",
	},
	keys: {
		status: STATUS.unavailable,
		message:
			"Inkline Pro can't check license keys right now, and yours may be fine. Try again in a few minutes.",
	},
	files: {
		status: STATUS.unavailable,
		message: "Inkline Pro can't read its files right now. Try again in a few minutes.",
	},
} satisfies Record<string, Refusal>;

/** A key whose last paid year ended before the version it asks for, or before the item came out. */
function ended(updatesUntil: string, newest: string | undefined): Refusal {
	const covers =
		newest === undefined
			? "It covers no version of this component, which came out later. Renew the license to get it."
			: `The newest version it covers is ${newest}. Install that version of the package, and ask for it with ?${VERSION_PARAMETER}=${newest}.`;
	return {
		status: STATUS.forbidden,
		message: `This license key is good, and its year of updates ended on ${updatesUntil}. ${covers}`,
		updatesUntil,
		...(newest !== undefined && { newest }),
	};
}

/** A version that was never uploaded, or one from before the item existed. */
function unknownVersion(newest: string): Refusal {
	return {
		status: STATUS.conflict,
		message: `Inkline Pro has this component, but not for that version of the package. The newest version your key covers is ${newest}. Install that version of the package, and ask for it with ?${VERSION_PARAMETER}=${newest}.`,
		newest,
	};
}

export async function answer(request: Request, files: Files, keys: KeySource): Promise<Response> {
	if (!METHODS.includes(request.method)) {
		return refuse(REFUSALS.method, { allow: METHODS.join(", ") });
	}
	const { pathname, searchParams } = new URL(request.url);
	const [, framework, name] = ITEM.exec(pathname) ?? [];
	if (framework === undefined || name === undefined) {
		return refuse(REFUSALS.notFound);
	}

	let releases: Array<Release>;
	try {
		releases = readReleases(await (await files.get(releasesPath(framework)))?.json());
	} catch (error) {
		return unavailable("files", error);
	}
	// Before the key, so a mistyped name reads the same with any key, and never reaches Polar.
	if (!hasItem(releases, name)) {
		return refuse(REFUSALS.notFound);
	}

	const key = readKey(request);
	if (key === undefined) {
		return refuse(REFUSALS.missing);
	}
	let checked: KeyAnswer;
	try {
		checked = await keys.check(key);
	} catch (error) {
		return unavailable("keys", error);
	}
	if (checked.state === "invalid") {
		return refuse(REFUSALS.invalid);
	}

	const asked = searchParams.get(VERSION_PARAMETER) ?? undefined;
	const choice = chooseRelease(releases, name, asked, checked.updatesUntil);
	if (choice.kind === "ended") {
		return refuse(ended(choice.updatesUntil, choice.newest));
	}
	if (choice.kind === "unknownVersion") {
		return refuse(unknownVersion(choice.newest));
	}
	try {
		const path = itemPath(framework, choice.version, name);
		const file = await files.get(path);
		if (!file) {
			throw new Error(`the list of versions names ${path}, which isn't in the bucket`);
		}
		return new Response(file.body, { headers: { ...HEADERS, "content-type": "application/json" } });
	} catch (error) {
		return unavailable("files", error);
	}
}

/**
 * A refusal, in the shape its readers print: shadcn shows `error` and `message`, and `inkline` reads
 * the status, `updatesUntil` and `newest`.
 *
 * A 401 has no `WWW-Authenticate` header, which makes some clients ask for a login.
 */
function refuse({ status, ...fields }: Refusal, headers: Record<string, string> = {}): Response {
	return Response.json(
		{ error: "Inkline Pro", ...fields },
		{ status, headers: { ...HEADERS, ...headers } },
	);
}

/** Logs what failed, in one line that holds neither the key nor the address, where a key can end up by mistake. */
export function logFailure(what: string, error: unknown): void {
	console.error(what, error instanceof Error ? error.message : "unknown error");
}

/** Logs why there's no answer, and says so. */
function unavailable(what: "keys" | "files", error: unknown): Response {
	logFailure(what === "keys" ? "Can't check a key:" : "Can't read the files:", error);
	return refuse(REFUSALS[what]);
}

/** The key in `Authorization: Bearer <key>`, the header shadcn and `inkline` both send. */
function readKey(request: Request): string | undefined {
	return /^Bearer +(\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
}
