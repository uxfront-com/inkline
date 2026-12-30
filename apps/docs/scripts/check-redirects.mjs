// Checks that a host redirects the old inkline.io URLs (app/data/old-site.ts):
//
//   node scripts/check-redirects.mjs https://next.inkline.io
//
// It asks for each URL with `curl -sI`, prints one line per failure and exits 1
// on any. With `--list` in place of the host, it prints every old page the map
// knows and asks for nothing.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { OLD_PAGES, OLD_PAGES_WITHOUT_REDIRECT, OLD_SECTIONS } from "../app/data/old-site.ts";

const CONCURRENT_REQUESTS = 8;
const REQUEST_SECONDS = 20;

const run = promisify(execFile);

/** The first response to a URL: its status, and the absolute URL it redirects to, if any. */
async function head(url) {
	const { stdout } = await run("curl", [
		"-sSI",
		"--max-time",
		String(REQUEST_SECONDS),
		"--output",
		"/dev/null",
		"--write-out",
		"%{http_code} %{redirect_url}",
		url,
	]);
	const [status, location] = stdout.split(" ");
	return { status: Number(status), location };
}

/** What's wrong with the response to a check's path, or undefined when it's right. */
async function failure(origin, { path, status, to }) {
	const url = origin + path;
	let response;
	try {
		response = await head(url);
	} catch (error) {
		return `${url}: ${error.stderr?.trim() || error.message}`;
	}
	if (response.status !== status) {
		return `${url}: expected ${status}, got ${response.status}`;
	}
	if (to && response.location !== origin + to) {
		return `${url}: expected a redirect to ${origin + to}, got ${response.location}`;
	}
	return undefined;
}

const bothForms = (path) => [path, `${path}/`];

const checks = [
	...Object.entries(OLD_PAGES).flatMap(([from, to]) =>
		bothForms(from).map((path) => ({ path, status: 301, to })),
	),
	...Object.entries(OLD_SECTIONS).map(([section, to]) => ({
		path: `${section}/a-page-the-map-does-not-list`,
		status: 301,
		to,
	})),
	...OLD_PAGES_WITHOUT_REDIRECT.flatMap(bothForms).map((path) => ({ path, status: 404 })),
	...[...new Set([...Object.values(OLD_PAGES), ...Object.values(OLD_SECTIONS)])].map((path) => ({
		path,
		status: 200,
	})),
];

const [target] = process.argv.slice(2);

if (target === "--list") {
	console.log([...Object.keys(OLD_PAGES), ...OLD_PAGES_WITHOUT_REDIRECT].sort().join("\n"));
} else if (!/^https?:$/.test(URL.parse(target)?.protocol ?? "")) {
	console.error(
		"Usage: node scripts/check-redirects.mjs <base URL, like https://inkline.io> | --list",
	);
	process.exitCode = 2;
} else {
	const { origin } = new URL(target);
	const failures = [];
	for (let start = 0; start < checks.length; start += CONCURRENT_REQUESTS) {
		const batch = checks.slice(start, start + CONCURRENT_REQUESTS);
		failures.push(
			...(await Promise.all(batch.map((check) => failure(origin, check)))).filter(Boolean),
		);
	}
	for (const line of failures) {
		console.log(line);
	}
	console.log(`${failures.length} failures in ${checks.length} requests`);
	process.exitCode = failures.length ? 1 : 0;
}
