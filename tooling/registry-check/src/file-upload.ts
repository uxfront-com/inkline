/**
 * The File Upload in a starter app: a page for each of its two versions, and what people have to be
 * able to do there. `cli.ts` runs it on Qwik, whose optimizer rewrites the package as it builds the app
 * and has broken this component before, which no test of the package alone showed.
 */
import type { IncomingMessage, Server } from "node:http";
import { createServer } from "node:http";
import { buffer } from "node:stream/consumers";

import type { Browser, Page } from "playwright";

const FIELD = "photos";
const FIRST = { name: "a.txt", text: "AAA" };
const CHOSEN: Array<ChosenFile> = [FIRST, { name: "b.txt", text: "BBB" }];
const TIMEOUT = 10_000;
/** The starter's dev server answers this stylesheet of Styleframe's with a 404, on every page. */
const MISSING_IN_DEV = "virtual:styleframe.css";

interface ChosenFile {
	name: string;
	text: string;
}

interface Upload {
	path: string;
	tag: string;
	imports: string;
}

const UPLOADS: Array<Upload> = [
	{
		path: "upload",
		tag: "IFileUploadBase",
		imports: `import { fileOf, IFileUploadBase } from "@inkline/qwik";`,
	},
	{
		path: "styled",
		tag: "IFileUpload",
		imports: `import { fileOf } from "@inkline/qwik";

import IFileUpload from "../../inkline/components/file-upload/styled/IFileUpload";`,
	},
];

/** The Qwik app's pages, by path. Each has a form that sends to `action`, and shows the first `File`. */
export function uploadPages(action: string): Record<string, string> {
	return Object.fromEntries(
		UPLOADS.map(({ path, tag, imports }) => [
			`src/routes/${path}/index.tsx`,
			`import type { FileUploadItem } from "@inkline/qwik";
${imports}
import { component$, useSignal } from "@qwik.dev/core";

export default component$(() => {
	const files = useSignal<FileUploadItem[]>([]);
	const returned = useSignal("");
	return (
		<form action="${action}" method="post" enctype="multipart/form-data">
			<label for="${FIELD}">Photos</label>
			<${tag}
				id="${FIELD}"
				name="${FIELD}"
				multiple
				files={files.value}
				onFilesChange$={(next) => {
					files.value = next;
				}}
			/>
			<button
				type="button"
				onClick$={async () => {
					const file = fileOf(files.value[0].id);
					returned.value = file ? \`\${file.name}: \${await file.text()}\` : "no file";
				}}
			>
				Read
			</button>
			<output>{returned.value}</output>
			<button type="submit">Send</button>
		</form>
	);
});
`,
		]),
	);
}

/** A server that answers a form with the files it got, as JSON. It isn't started yet. */
export function formServer(): Server {
	return createServer((request, response) => {
		filesIn(request).then(
			(files) => response.end(JSON.stringify(files)),
			(error: unknown) => response.writeHead(500).end(String(error)),
		);
	});
}

async function filesIn(request: IncomingMessage): Promise<Array<ChosenFile | string>> {
	const headers = { "content-type": request.headers["content-type"] ?? "" };
	const form = await new Response(await buffer(request), { headers }).formData();
	return Promise.all(
		form
			.getAll(FIELD)
			.map(async (file) =>
				typeof file === "string" ? file : { name: file.name, text: await file.text() },
			),
	);
}

/** Uses the File Upload on each page of a served app, and returns what went wrong. */
export async function useUploads(browser: Browser, url: string): Promise<Array<string>> {
	const problems = await Promise.all(
		UPLOADS.map(async ({ path, tag }) => {
			const errors = await pageErrors(browser, `${url}/${path}/`);
			return errors.map((error) => `${tag} at /${path}/: ${error}`);
		}),
	);
	return problems.flat();
}

/** What the page threw or logged as an error while its File Upload was used, then what didn't work. */
async function pageErrors(browser: Browser, url: string): Promise<Array<string>> {
	const page = await browser.newPage();
	page.setDefaultTimeout(TIMEOUT);
	const errors: Array<string> = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (message.type() === "error" && !message.location().url.includes(MISSING_IN_DEV)) {
			errors.push(message.text());
		}
	});
	try {
		await page.goto(url);
		await sendFiles(page);
	} catch (error) {
		errors.push((error as Error).message);
	} finally {
		await page.close();
	}
	return errors;
}

/** Chooses the files one after the other, reads the first back and sends them. */
async function sendFiles(page: Page): Promise<void> {
	const rows = page.locator('[data-slot="item"] [data-slot="name"]');
	// It shows once the script runs.
	await page.locator('[data-slot="choose"]').waitFor();
	for (const [index, { name, text }] of CHOSEN.entries()) {
		await page
			.locator(`#${FIELD}`)
			.setInputFiles({ name, mimeType: "text/plain", buffer: Buffer.from(text) });
		await rows.nth(index).waitFor();
	}
	expectSame(
		"the list",
		await rows.allInnerTexts(),
		CHOSEN.map(({ name }) => name),
	);

	await page.getByRole("button", { name: "Read", exact: true }).click();
	const returned = page.locator("output:not(:empty)");
	expectSame("`fileOf`", await returned.innerText(), `${FIRST.name}: ${FIRST.text}`);

	await page.getByRole("button", { name: "Send", exact: true }).click();
	await page.waitForURL((current) => current.pathname === "/sent");
	expectSame("the form", await page.locator("body").innerText(), JSON.stringify(CHOSEN));
}

function expectSame(what: string, actual: unknown, expected: unknown): void {
	if (JSON.stringify(actual) !== JSON.stringify(expected)) {
		throw new Error(`${what} has ${JSON.stringify(actual)}, not ${JSON.stringify(expected)}`);
	}
}
