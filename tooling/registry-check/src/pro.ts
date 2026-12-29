/**
 * Inkline Pro's Data Table on a starter app's page, in its two forms. Its behavior is a package anyone
 * can install, so one page takes `IDataTableBase` from `@inkline-pro/<framework>` with neither a key
 * nor an account. Its look is copied in with a license key, so the other takes `IDataTable` from the
 * files `inkline add` or shadcn's command wrote (`route.ts`).
 */
import type { Browser, Page } from "playwright";

declare global {
	interface Window {
		/** What the page's live region said since the check began to listen. */
		inklineSaid?: Array<string>;
	}
}

/** What a page of the table holds by default. */
const PAGE = 10;
/** More rows than two pages hold, where every other one is an Ada, so a search for them leaves more than a page. */
const COUNT = 24;
const SEARCH = "Ada";
const FOUND = Array.from({ length: COUNT / 2 }, (_, index) => `${SEARCH} ${index * 2 + 1}`);
/** What the table says after the search: the rows on all pages, in the default `loadedLabel`. */
const SAID = `${FOUND.length} rows`;
/** Longer than a message waits for a live region that's new, so a second one would show. */
const SETTLED = 300;
/** What only the look's recipe sets on the table's frame. */
const LOOK = { selector: ".data-table", property: "container-name", value: "data-table" };

const COLUMNS = `[{ key: "name", label: "Name" }]`;
const ROWS = `Array.from({ length: ${COUNT} }, (_, index) => ({ id: String(index), name: \`\${index % 2 === 0 ? "${SEARCH}" : "Grace"} \${index + 1}\` }))`;
const DATA = `const columns = ${COLUMNS};\nconst rows = ${ROWS};\n`;

/** Where each starter's page finds the copied Data Table. */
const COPIED: Record<string, string> = {
	react: "./inkline/components/data-table/styled/IDataTable",
	vue: "./inkline/components/data-table/styled/IDataTable.vue",
	svelte: "./inkline/components/data-table/styled/IDataTable.svelte",
	solid: "./inkline/components/data-table/styled/IDataTable",
	angular: "../inkline/components/data-table/styled/i-data-table",
	qwik: "../inkline/components/data-table/styled/IDataTable",
	astro: "../inkline/components/data-table/styled/IDataTable.astro",
};

/**
 * The file of a starter that puts the Data Table where the Button was: the copied one with its look,
 * or the package's with none.
 */
export function dataTablePage(framework: string, copied: boolean): Record<string, string> {
	const name = copied ? "IDataTable" : "IDataTableBase";
	const load = copied
		? `import ${name} from "${COPIED[framework]}";`
		: `import { ${name} } from "@inkline-pro/${framework}";`;
	const table = `<${name} id="people" caption="People" columns={columns} rows={rows} />`;
	const pages: Record<string, Record<string, string>> = {
		react: {
			"src/App.tsx": `${load}

${DATA}
export default function App() {
	return ${table};
}
`,
		},
		vue: {
			"src/App.vue": `<script setup lang="ts">
${load}

${DATA}</script>

<template>
	<${name} id="people" caption="People" :columns="columns" :rows="rows" />
</template>
`,
		},
		svelte: {
			"src/App.svelte": `<script lang="ts">
	${load}

	${DATA}</script>

${table}
`,
		},
		solid: {
			"src/App.tsx": `${load}

${DATA}
export default function App() {
	return ${table};
}
`,
		},
		angular: {
			"src/app/app.ts": `import { Component } from "@angular/core";
${load}

@Component({
	selector: "app-root",
	imports: [${name}],
	template: \`<uf-i-data-table${copied ? "" : "-base"} id="people" caption="People" [columns]="columns" [rows]="rows" />\`,
})
export class App {
	columns = ${COLUMNS};
	rows = ${ROWS};
}
`,
		},
		qwik: {
			"src/routes/index.tsx": `import { component$ } from "@qwik.dev/core";
${load}

${DATA}
export default component$(() => ${table});
`,
		},
		astro: {
			"src/pages/index.astro": `---
${load}
${copied ? 'import "virtual:styleframe.css";\n' : ""}
${DATA}---

<html lang="en">
	<head>
		<meta charset="utf-8" />
		<title>Inkline Pro</title>
	</head>
	<body>
		${table}
	</body>
</html>
`,
		},
	};
	const page = pages[framework];
	if (!page) {
		throw new Error(`no page of the Data Table for the ${framework} starter app`);
	}
	return page;
}

/**
 * What's wrong with the Data Table in the app's page, or in the server's when it has its own. The
 * server's has a page of rows. Where a script runs, a search leaves the rows it names, and the live
 * region says once how many they are on all pages. `styled` also wants the look on both.
 */
export async function dataTableProblems(
	browser: Browser,
	{
		page: url,
		server,
		live,
		styled,
	}: { page: string; server: string; live: boolean; styled: boolean },
): Promise<Array<string>> {
	const problems: Array<string> = [];
	const onServer = await browser.newPage({ javaScriptEnabled: false });
	await onServer.goto(server);
	const rendered = await onServer.locator("tbody tr").count();
	if (rendered !== PAGE) {
		problems.push(`the server renders ${rendered} rows of the Data Table, not ${PAGE}`);
	}
	if (styled) {
		problems.push(...(await lookProblems(onServer, "the server's page")));
	}
	await onServer.close();
	if (!live) {
		return problems;
	}

	const page = await browser.newPage();
	page.on("pageerror", (error) => problems.push(`the page threw: ${error.message}`));
	try {
		await page.goto(url);
		const search = page.getByRole("searchbox");
		await search.waitFor({ timeout: 10_000 });
		if (styled) {
			problems.push(...(await lookProblems(page, "the page")));
		}
		// Every message the page's live region gets from now on.
		await page.evaluate(() => {
			const said: Array<string> = [];
			window.inklineSaid = said;
			new MutationObserver((changes) => {
				for (const { target, addedNodes } of changes) {
					if ((target as Element).matches("[data-inkline-announcer]")) {
						said.push(...[...addedNodes].map((node) => node.textContent ?? ""));
					}
				}
			}).observe(document, { childList: true, subtree: true });
		});
		const said = () => page.evaluate(() => window.inklineSaid ?? []);
		const rows = () =>
			page.locator("tbody tr").evaluateAll((all) => all.map((row) => row.textContent.trim()));
		await search.fill(SEARCH);
		const wanted = FOUND.slice(0, PAGE);
		await waitFor(async () => (await rows()).join() === wanted.join());
		await waitFor(async () => (await said()).length > 0);
		await page.waitForTimeout(SETTLED);
		const heard = await said();
		if (heard.join() !== SAID) {
			problems.push(
				`after a search that leaves ${FOUND.length} rows, the live region got ${JSON.stringify(heard)}, not "${SAID}" once`,
			);
		}
	} catch (error) {
		problems.push(
			`a search for "${SEARCH}" in the Data Table doesn't leave the rows that have it and say their count: ${(error as Error).message}\n${await page.content()}`,
		);
	} finally {
		await page.close();
	}
	return problems;
}

/** Resolves once `done` does, and fails when it hasn't within ten seconds. */
async function waitFor(done: () => Promise<boolean>): Promise<void> {
	const deadline = Date.now() + 10_000;
	while (!(await done())) {
		if (Date.now() > deadline) {
			throw new Error("it didn't happen in 10 seconds");
		}
		await new Promise((resolve) => {
			setTimeout(resolve, 100);
		});
	}
}

/** What's wrong with the look of the table's frame on a page. */
async function lookProblems(page: Page, where: string): Promise<Array<string>> {
	const frame = page.locator(LOOK.selector);
	if ((await frame.count()) !== 1) {
		return [`${where} has ${await frame.count()} elements with the recipe's class, not 1`];
	}
	const value = await frame.evaluate(
		(element, property) => getComputedStyle(element).getPropertyValue(property),
		LOOK.property,
	);
	return value === LOOK.value
		? []
		: [`${where}: the recipe's ${LOOK.property} is "${value}", not "${LOOK.value}"`];
}
