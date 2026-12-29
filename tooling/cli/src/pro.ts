/**
 * The items of Inkline Pro, read from its endpoint with the reader's license key. The command asks
 * for a name only when the installed package doesn't have it, so a free component needs no network.
 *
 * No message here repeats the key, the endpoint's own text or an error of `fetch` that could quote a
 * header.
 */
import { fail } from "./fail.ts";
import type { Installed, Item, ItemFile, Release } from "./items.ts";
import { installedVersion } from "./items.ts";
import type { Project } from "./project.ts";
import { installLine } from "./project.ts";

const KEY_VARIABLE = "INKLINE_PRO_KEY";
const URL_VARIABLE = "INKLINE_PRO_URL";
const DEFAULT_URL = "https://pro.inkline.io";
/** Where a key may travel unencrypted, for a test's own endpoint. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

const TIMEOUT_SECONDS = 10;
const STATUS = {
	ok: 200,
	unauthorized: 401,
	forbidden: 403,
	notFound: 404,
	conflict: 409,
	unavailable: 503,
};

const LABEL = "Inkline Pro";
/** The scope of the packages a Pro component's behavior comes from. */
const SCOPE = "@inkline-pro";

/** What a component's name looks like. Only a name like this becomes part of a URL. */
const NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
/** The endpoint's list of its items, at the path an item of this name would have. */
const INDEX = "index";

/** What a date looks like, like `2027-12-29`. */
const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** What a release's version looks like, like `1.2.0` or `2.0.0-beta.1`. No license key fits it. */
const VERSION = /^\d+\.\d+\.\d+(?:-[a-z]+\.\d+)?$/;

/**
 * The items with these names, which the installed package doesn't have, from the release of the Pro
 * package the project has, or from the newest one the key covers. It fails when one can't be read.
 */
export async function readProItems(
	project: Project,
	installed: Installed,
	framework: string,
	names: Array<string>,
): Promise<Release> {
	const unknown = names.filter((name) => !NAME.test(name) || name === INDEX);
	if (unknown.length > 0) {
		fail(`${installed.label} has no ${quoted(unknown)}. ${freeNames(installed)}`);
	}
	const url = endpoint();
	const key = readKey();
	const library = `${SCOPE}/${framework}`;
	const version = installedVersion(project, library);
	const label = version === undefined ? LABEL : `${LABEL} ${version}`;
	const answers = await Promise.all(
		names.map(async (name) => ({
			name,
			...(await ask(itemUrl(url, framework, name, version), key)),
		})),
	);

	const failed = answers.find(({ problem }) => problem !== undefined);
	if (failed) {
		fail(
			`${installed.label} has no ${quoted(names)}, and Inkline Pro can't be reached at ${url.origin}: ${failed.problem}. ${freeNames(installed)}`,
		);
	}
	const missing = answers.filter(({ status }) => status === STATUS.notFound);
	if (missing.length > 0) {
		fail(
			`${installed.label} has no ${quoted(missing.map(({ name }) => name))}, and neither does ${label}. ${freeNames(installed)}`,
		);
	}
	return {
		label,
		items: answers.map(({ name, status, body }) => {
			if (status === STATUS.unauthorized) {
				fail(refusal(name, key));
			}
			const covered = status === STATUS.forbidden ? parseCovered(body) : undefined;
			if (covered) {
				fail(
					`the license key in ${KEY_VARIABLE} is good, and its updates ended on ${covered.updatesUntil}. The newest version it covers is ${library} ${covered.newest}. Install that one, then run this again:\n${installLine(project, [`${library}@${covered.newest}`])}`,
				);
			}
			const ended = status === STATUS.forbidden ? parseEnded(body) : undefined;
			if (ended !== undefined) {
				fail(
					`the license key in ${KEY_VARIABLE} is good, and its updates ended on ${ended}. "${name}" came out after that, so the key covers no version of it. Renew your license to get it.`,
				);
			}
			const newest = status === STATUS.conflict ? parseNewest(body) : undefined;
			if (newest !== undefined) {
				fail(
					`${LABEL} has "${name}", but not for ${library}${version === undefined ? "" : ` ${version}`}. The newest version the license key in ${KEY_VARIABLE} covers is ${library} ${newest}. Install that one, then run this again:\n${installLine(project, [`${library}@${newest}`])}`,
				);
			}
			if (status === STATUS.unavailable && key !== undefined) {
				fail(
					`${LABEL} can't check license keys right now, and the one in ${KEY_VARIABLE} may be fine. Try again in a few minutes.`,
				);
			}
			if (status !== STATUS.ok) {
				fail(`${url.origin} answered ${status} for "${name}". Try again in a few minutes.`);
			}
			return (
				parseItem(body, name) ??
				fail(
					`${url.origin} answered with something that isn't the component "${name}". Try again in a few minutes, or update this command with \`npx inkline@latest\`.`,
				)
			);
		}),
	};
}

/** The endpoint's address, with a slash at its end. */
function endpoint(): URL {
	const address = process.env[URL_VARIABLE] || DEFAULT_URL;
	const url = URL.canParse(address) ? new URL(address) : undefined;
	const encrypted = url?.protocol === "https:";
	const local = url?.protocol === "http:" && LOCAL_HOSTS.has(url.hostname);
	if (!url || !(encrypted || local) || url.username || url.password) {
		return fail(
			`${URL_VARIABLE} isn't an address this command can send a key to. Use an https:// address with no user name in it, or http://localhost.`,
		);
	}
	url.pathname = `${url.pathname.replace(/\/+$/, "")}/`;
	return url;
}

/** The key, or `undefined` when there's none. A header can't hold every character. */
function readKey(): string | undefined {
	const key = process.env[KEY_VARIABLE]?.trim();
	if (key && !/^[!-~]+$/.test(key)) {
		fail(`${KEY_VARIABLE} holds a space or another character no license key has. Copy it again.`);
	}
	return key || undefined;
}

interface Answer {
	status?: number;
	body?: string;
	/** Why there's no answer. */
	problem?: string;
}

/** An item's address, at one version of the Pro package when there's one to match. */
function itemUrl(base: URL, framework: string, name: string, version: string | undefined): URL {
	const url = new URL(`r/${framework}/${name}.json`, base);
	if (version !== undefined) {
		url.searchParams.set("version", version);
	}
	return url;
}

async function ask(url: URL, key: string | undefined): Promise<Answer> {
	try {
		const response = await fetch(url, {
			headers: key === undefined ? {} : { authorization: `Bearer ${key}` },
			// A redirect could send the key to another host, so it counts as a wrong answer.
			redirect: "manual",
			signal: AbortSignal.timeout(TIMEOUT_SECONDS * 1000),
		});
		return { status: response.status, body: await response.text() };
	} catch (error) {
		return { problem: problemOf(error as Error) };
	}
}

/** What went wrong with a request, like `ENOTFOUND`. */
function problemOf(error: Error): string {
	if (error.name === "TimeoutError") {
		return `no answer in ${TIMEOUT_SECONDS} seconds`;
	}
	const { code } = (error.cause ?? {}) as NodeJS.ErrnoException;
	return code ?? "the request failed";
}

/** Why the endpoint takes no key, or not this one. It gives one answer for every key it refuses. */
function refusal(name: string, key: string | undefined): string {
	if (key === undefined) {
		return `"${name}" is part of Inkline Pro, and needs a license key. Set ${KEY_VARIABLE} to yours, and run this again.`;
	}
	return `the license key in ${KEY_VARIABLE} was refused: it's mistyped, expired or revoked. Check ${KEY_VARIABLE}, and run this again.`;
}

/** What a key still gets once its year of updates has ended. */
interface Covered {
	/** The day its updates ended. */
	updatesUntil: string;
	/** The newest version of the Pro package it covers. */
	newest: string;
}

/** What a 403 says the key covers, or `undefined` when its body holds anything but a date and a version. */
function parseCovered(body: string | undefined): Covered | undefined {
	const { updatesUntil } = parseBody<Covered>(body);
	const newest = parseNewest(body);
	return typeof updatesUntil === "string" && DATE.test(updatesUntil) && newest !== undefined
		? { updatesUntil, newest }
		: undefined;
}

/**
 * The day a 403 says the key's updates ended, when it names no version at all: the component came
 * out later, so there's none to install. `undefined` when its body holds anything else.
 */
function parseEnded(body: string | undefined): string | undefined {
	const { updatesUntil, newest } = parseBody<Covered>(body);
	return typeof updatesUntil === "string" && DATE.test(updatesUntil) && newest === undefined
		? updatesUntil
		: undefined;
}

/**
 * The newest version a refusal says the key covers, or `undefined` when its body holds anything but
 * a version. A 409 carries it when the endpoint has the component, and not for the version asked.
 */
function parseNewest(body: string | undefined): string | undefined {
	const { newest } = parseBody<Covered>(body);
	return typeof newest === "string" && VERSION.test(newest) ? newest : undefined;
}

/** The item in an answer's body, or `undefined` when it holds anything else. */
function parseItem(body: string | undefined, name: string): Item | undefined {
	const { name: itemName, dependencies, files } = parseBody<Item>(body);
	return itemName === name &&
		Array.isArray(dependencies) &&
		dependencies.every((dependency) => typeof dependency === "string") &&
		Array.isArray(files) &&
		files.length > 0 &&
		files.every(isItemFile)
		? { name, dependencies, files }
		: undefined;
}

/** The fields in an answer's body, none of them checked. There are none when it isn't JSON. */
function parseBody<T>(body: string | undefined): Partial<T> {
	try {
		return (JSON.parse(body ?? "") ?? {}) as Partial<T>;
	} catch {
		return {};
	}
}

function isItemFile(file: Partial<ItemFile> | null): boolean {
	return (
		typeof file?.path === "string" &&
		typeof file.target === "string" &&
		typeof file.content === "string"
	);
}

/** `"tabel" or "buton"`. */
function quoted(names: Array<string>): string {
	return names.map((name) => `"${name}"`).join(" or ");
}

function freeNames({ names }: Installed): string {
	return `It has: ${names.join(", ")}.`;
}
