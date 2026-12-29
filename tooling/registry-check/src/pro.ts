/**
 * Inkline Pro in a starter app. Its behavior is a package anyone can install, and only the look takes a
 * license key, so the check adds `@inkline-pro/<framework>` with neither a key nor an account, puts its
 * Data Table on the app's page and uses it.
 */
import type { Browser } from "playwright";

/** What a page of the table holds by default, and one row more, for the search to find. */
const PAGE = 10;
const LAST = `Ada ${PAGE + 1}`;
const COLUMNS = `[{ key: "name", label: "Name" }]`;
const ROWS = `Array.from({ length: ${PAGE + 1} }, (_, index) => ({ id: String(index), name: \`Ada \${index + 1}\` }))`;
const DATA = `const columns = ${COLUMNS};\nconst rows = ${ROWS};\n`;
const JSX_TABLE = `<IDataTableBase id="people" caption="People" columns={columns} rows={rows} />`;

/** The file of each starter that puts the Data Table where the Button was. */
export const PRO_PAGES: Record<string, Record<string, string>> = {
	react: {
		"src/App.tsx": `import { IDataTableBase } from "@inkline-pro/react";

${DATA}
export default function App() {
	return ${JSX_TABLE};
}
`,
	},
	vue: {
		"src/App.vue": `<script setup lang="ts">
import { IDataTableBase } from "@inkline-pro/vue";

${DATA}</script>

<template>
	<IDataTableBase id="people" caption="People" :columns="columns" :rows="rows" />
</template>
`,
	},
	svelte: {
		"src/App.svelte": `<script lang="ts">
	import { IDataTableBase } from "@inkline-pro/svelte";

	${DATA}</script>

${JSX_TABLE}
`,
	},
	solid: {
		"src/App.tsx": `import { IDataTableBase } from "@inkline-pro/solid";

${DATA}
export default function App() {
	return ${JSX_TABLE};
}
`,
	},
	angular: {
		"src/app/app.ts": `import { Component } from "@angular/core";
import { IDataTableBase } from "@inkline-pro/angular";

@Component({
	selector: "app-root",
	imports: [IDataTableBase],
	template: \`<uf-i-data-table-base id="people" caption="People" [columns]="columns" [rows]="rows" />\`,
})
export class App {
	columns = ${COLUMNS};
	rows = ${ROWS};
}
`,
	},
	qwik: {
		"src/routes/index.tsx": `import { component$ } from "@qwik.dev/core";
import { IDataTableBase } from "@inkline-pro/qwik";

${DATA}
export default component$(() => ${JSX_TABLE});
`,
	},
	astro: {
		"src/pages/index.astro": `---
import { IDataTableBase } from "@inkline-pro/astro";

${DATA}---

<html lang="en">
	<head>
		<meta charset="utf-8" />
		<title>Inkline Pro</title>
	</head>
	<body>
		${JSX_TABLE}
	</body>
</html>
`,
	},
};

/** What's wrong with the Data Table in the app's page, or in the server's when it has its own. */
export async function dataTableProblems(
	browser: Browser,
	{ page: url, server, live }: { page: string; server: string; live: boolean },
): Promise<Array<string>> {
	const problems: Array<string> = [];
	const onServer = await browser.newPage({ javaScriptEnabled: false });
	await onServer.goto(server);
	const rendered = await onServer.locator("tbody tr").count();
	if (rendered !== PAGE) {
		problems.push(`the server renders ${rendered} rows of the Data Table, not ${PAGE}`);
	}
	await onServer.close();
	if (!live) {
		return problems;
	}

	const page = await browser.newPage();
	page.on("pageerror", (error) => problems.push(`the page threw: ${error.message}`));
	try {
		await page.goto(url);
		await page.getByRole("searchbox").fill(LAST);
		await page.locator("tbody tr:only-child", { hasText: LAST }).waitFor({ timeout: 10_000 });
	} catch (error) {
		problems.push(
			`a search in the Data Table doesn't leave the one row it names: ${(error as Error).message}\n${await page.content()}`,
		);
	} finally {
		await page.close();
	}
	return problems;
}
