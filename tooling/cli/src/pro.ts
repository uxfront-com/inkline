/**
 * The items of Inkline Pro, read from its endpoint with the reader's license key. The command asks
 * for a name only when the installed package doesn't have it, so a free component needs no network.
 *
 * No message here repeats the key, the endpoint's own text or an error of `fetch` that could quote a
 * header.
 */
import fs from "node:fs";
import { basename, dirname, join } from "node:path";

import { fail } from "./fail.ts";
import type { Installed, Item, ItemFile, Release } from "./items.ts";
import type { Project } from "./project.ts";
import { findLockfile } from "./project.ts";

const KEY_VARIABLE = "INKLINE_PRO_KEY";
const URL_VARIABLE = "INKLINE_PRO_URL";
const DEFAULT_URL = "https://pro.inkline.io";
/** Where a key may travel unencrypted, for a test's own endpoint. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

const TIMEOUT_SECONDS = 10;
const STATUS = { ok: 200, unauthorized: 401, forbidden: 403, notFound: 404 };

const LABEL = "Inkline Pro";
/** The scope of the packages a Pro component's behavior comes from. */
export const PRO_SCOPE = "@inkline-pro";

/** What a component's name looks like. Only a name like this becomes part of a URL. */
const NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
/** The endpoint's list of its items, at the path an item of this name would have. */
const INDEX = "index";

/** The items with these names, which the installed package doesn't have. It fails when one can't be read. */
export async function readProItems(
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
	const answers = await Promise.all(
		names.map(async (name) => ({ name, ...(await ask(url, framework, name, key)) })),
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
			`${installed.label} has no ${quoted(missing.map(({ name }) => name))}, and neither does Inkline Pro. ${freeNames(installed)}`,
		);
	}
	return {
		label: LABEL,
		items: answers.map(({ name, status, body }) => {
			if (status === STATUS.unauthorized || status === STATUS.forbidden) {
				fail(refusal(name, status, key));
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

/**
 * How the project's package manager gets the Pro packages, to read above the install line. It shows
 * the key's variable, never its value.
 */
export function registrySetup(project: Project): string {
	const registry = new URL("npm/", endpoint());
	const lockfile = findLockfile(project);
	const dir = lockfile ? dirname(lockfile) : project.dir;
	const scope = `${PRO_SCOPE}:registry=${registry.href}`;
	const token = `//${registry.host}${registry.pathname}:_authToken`;
	const key = `\${${KEY_VARIABLE}}`;

	if (lockfile && isYarnBerry(lockfile)) {
		return `Add this to ${join(dir, ".yarnrc.yml")}:
npmScopes:
  ${PRO_SCOPE.slice(1)}:
    npmRegistryServer: "${registry.href.replace(/\/$/, "")}"
    npmAlwaysAuth: true
    npmAuthToken: "${key}"`;
	}
	// pnpm expands no variable in a project's credentials, so the key's line goes in the reader's own
	// config.
	if (lockfile && basename(lockfile) === "pnpm-lock.yaml") {
		return `Add this to ${join(dir, ".npmrc")}:
${scope}

And run this once on each machine:
pnpm config set "${token}" '${key}'`;
	}
	return `Add this to ${join(dir, ".npmrc")}:
${scope}
${token}=${key}`;
}

/** Yarn 2 and later read `.yarnrc.yml`. Only Yarn 1 opens its lockfile with this comment. */
function isYarnBerry(lockfile: string): boolean {
	return (
		basename(lockfile) === "yarn.lock" &&
		!fs.readFileSync(lockfile, "utf8").includes("# yarn lockfile v1")
	);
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
	url.search = "";
	url.hash = "";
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

async function ask(
	url: URL,
	framework: string,
	name: string,
	key: string | undefined,
): Promise<Answer> {
	try {
		const response = await fetch(new URL(`r/${framework}/${name}.json`, url), {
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

function refusal(name: string, status: number, key: string | undefined): string {
	if (key === undefined) {
		return `"${name}" is part of Inkline Pro, and needs a license key. Set ${KEY_VARIABLE} to yours, and run this again.`;
	}
	return status === STATUS.forbidden
		? `the license key in ${KEY_VARIABLE} was revoked, so it can't add "${name}". Set ${KEY_VARIABLE} to a current one.`
		: `the license key in ${KEY_VARIABLE} isn't valid. Check it for typos, or whether its license has ended.`;
}

/** The item in an answer's body, or `undefined` when it holds anything else. */
function parseItem(body: string | undefined, name: string): Item | undefined {
	let json: unknown;
	try {
		json = JSON.parse(body ?? "");
	} catch {
		return undefined;
	}
	const { name: itemName, dependencies, files } = (json ?? {}) as Partial<Item>;
	return itemName === name &&
		Array.isArray(dependencies) &&
		dependencies.every((dependency) => typeof dependency === "string") &&
		Array.isArray(files) &&
		files.length > 0 &&
		files.every(isItemFile)
		? { name, dependencies, files }
		: undefined;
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
