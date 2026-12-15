/**
 * Each framework's starter app: the command that scaffolds it, and the changes a reader makes to set
 * up Styleframe and use the Button they added. Inkline's installation page shows the same setup.
 */

import { catalogVersion } from "@inkline/package-check/project";

/**
 * The starters' versions. `create-vite` 9.3.4 is the last one whose `solid-ts` is Solid 1, which
 * Inkline's package runs on.
 */
const CREATE_VITE = "create-vite@9.3.4";
const CREATE_ASTRO = "create-astro@5.3.3";
const ANGULAR_CLI = "@angular/cli@22.3.1";
/** Qwik's own starter. `create-vite`'s is Qwik 1, and Inkline's package runs on `@qwik.dev/core` 2. */
const CREATE_QWIK = "create-qwik@2.0.0-rc.5";

/** The folder of the project every starter is scaffolded into. */
export const APP_DIR = "app";

export interface App {
	/** The starter, as `pnpm dlx` takes it. It writes the app to `APP_DIR`. */
	starter: Array<string>;
	/** Packages the app adds beside Styleframe's, with their versions. */
	dependencies?: Record<string, string>;
	/** Packages the app keeps at the `catalog:`'s version everywhere. */
	overrides?: Array<string>;
	/** Files the reader writes, by path. */
	files: Record<string, string>;
	/** Files the reader changes, by path: each text, and what takes its place. */
	edits?: Record<string, Array<[from: string, to: string]>>;
	/**
	 * The app's own build, then its type check, each run with `pnpm exec`. The build goes first,
	 * since Styleframe's plugin writes the types of `virtual:styleframe` when Vite starts.
	 */
	build: Array<Array<string>>;
	/** Where the browser finds the app. */
	site:
		| {
				/** The build's folder, served as static files. */
				dir: string;
				/** The server render of an app that renders in the browser, when the build has none. */
				server?: {
					/** Writes the module that exports `render()`, and prints its HTML, with `pnpm exec`. */
					commands: Array<Array<string>>;
					/** The element of `index.html` the app mounts on. */
					mount: string;
				};
		  }
		| {
				/** A server that renders the app, run with `pnpm exec`, and then `--port <port>`. */
				command: Array<string>;
		  };
}

/** The Button every app renders, in the two spellings of a tag. */
const LABEL = "Save";
const JSX_BUTTON = `<IButton label="${LABEL}" color="primary" />`;
const COMPONENTS = "src/inkline/components/button/styled";
/** The same, from a file in `src/`. */
const BUTTON = "./inkline/components/button/styled/IButton";

const STYLEFRAME_CONFIG = `import {
	useDesignTokensPreset,
	useGlobalPreset,
	useModifiersPreset,
	useSanitizePreset,
	useUtilitiesPreset,
} from "@styleframe/theme";
import { styleframe } from "styleframe";

const s = styleframe();

useDesignTokensPreset(s);
useSanitizePreset(s);
useGlobalPreset(s);
useUtilitiesPreset(s);
useModifiersPreset(s);

export default s;
`;

/** Styleframe's plugin, which reads the app's own files for the recipes and utilities they use. */
const STYLEFRAME_PLUGIN = `styleframe({ scanner: { content: ["src/**/*.{ts,tsx,vue,svelte,astro}"] } })`;

function viteConfig(imports: string, plugin: string): string {
	return `${imports}
import styleframe from "styleframe/plugin/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [${plugin}, ${STYLEFRAME_PLUGIN}],
});
`;
}

/** One of `create-vite`'s apps, which renders in the browser, with a server entry beside it. */
function viteApp(
	template: string,
	app: {
		files: Record<string, string>;
		edits: App["edits"];
		types: Array<Array<string>>;
		serverEntry: string;
		mount: string;
	},
): App {
	return {
		starter: [CREATE_VITE, APP_DIR, "--template", template, "--no-interactive"],
		files: {
			"styleframe.config.ts": STYLEFRAME_CONFIG,
			"server.mjs": `import { render } from "./dist-server/entry-server.js";\n\nconsole.log(await render());\n`,
			...app.files,
		},
		edits: app.edits,
		build: [["vite", "build"], ...app.types],
		site: {
			dir: "dist",
			server: {
				commands: [
					["vite", "build", "--ssr", app.serverEntry, "--outDir", "dist-server"],
					["node", "server.mjs"],
				],
				mount: app.mount,
			},
		},
	};
}

/** `tsconfig.app.json` reads the types of `virtual:styleframe` that Styleframe's plugin writes. */
const VITE_TYPES: [string, string] = [
	'"include": ["src"]',
	'"include": ["src", ".styleframe/**/*.d.ts"]',
];

export const APPS: Record<string, App> = {
	react: viteApp("react-ts", {
		files: {
			"vite.config.ts": viteConfig('import react from "@vitejs/plugin-react";', "react()"),
			"src/App.tsx": `import IButton from "${BUTTON}";

export default function App() {
	return ${JSX_BUTTON};
}
`,
			"src/entry-server.tsx": `import { renderToString } from "react-dom/server";

import App from "./App.tsx";

export const render = () => renderToString(<App />);
`,
		},
		edits: {
			"src/main.tsx": [["import './index.css'", 'import "virtual:styleframe.css"']],
			"tsconfig.app.json": [VITE_TYPES],
		},
		types: [["tsc", "-b"]],
		serverEntry: "src/entry-server.tsx",
		mount: '<div id="root">',
	}),
	vue: viteApp("vue-ts", {
		files: {
			"vite.config.ts": viteConfig('import vue from "@vitejs/plugin-vue";', "vue()"),
			"src/App.vue": `<script setup lang="ts">
import IButton from "${BUTTON}.vue";
</script>

<template>
	${JSX_BUTTON}
</template>
`,
			"src/entry-server.ts": `import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

import App from "./App.vue";

export const render = () => renderToString(createSSRApp(App));
`,
		},
		edits: {
			"src/main.ts": [["import './style.css'", 'import "virtual:styleframe.css"']],
			"tsconfig.app.json": [
				['"include": ["src/**/*.ts"', '"include": [".styleframe/**/*.d.ts", "src/**/*.ts"'],
				// vue-tsc doesn't read an ambient module inside a component.
				[
					'"compilerOptions": {',
					'"compilerOptions": {\n    "paths": { "virtual:styleframe": ["./.styleframe/styleframe.d.ts"] },',
				],
			],
		},
		types: [["vue-tsc", "-b"]],
		serverEntry: "src/entry-server.ts",
		mount: '<div id="app">',
	}),
	svelte: viteApp("svelte-ts", {
		files: {
			"vite.config.ts": viteConfig(
				'import { svelte } from "@sveltejs/vite-plugin-svelte";',
				"svelte()",
			),
			"src/App.svelte": `<script lang="ts">
	import IButton from "${BUTTON}.svelte";
</script>

${JSX_BUTTON}
`,
			"src/entry-server.ts": `import { render as renderSvelte } from "svelte/server";

import App from "./App.svelte";

export const render = () => renderSvelte(App).body;
`,
		},
		edits: {
			"src/main.ts": [["import './app.css'", 'import "virtual:styleframe.css"']],
			"tsconfig.app.json": [
				['"include": ["src/**/*.ts"', '"include": [".styleframe/**/*.d.ts", "src/**/*.ts"'],
			],
		},
		types: [["svelte-check", "--tsconfig", "./tsconfig.app.json"]],
		serverEntry: "src/entry-server.ts",
		mount: '<div id="app">',
	}),
	solid: viteApp("solid-ts", {
		files: {
			"vite.config.ts": `import styleframe from "styleframe/plugin/vite";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig(({ isSsrBuild }) => ({
	plugins: [solid({ ssr: isSsrBuild === true }), ${STYLEFRAME_PLUGIN}],
}));
`,
			"src/App.tsx": `import IButton from "${BUTTON}";

export default function App() {
	return ${JSX_BUTTON};
}
`,
			"src/entry-server.tsx": `import { renderToString } from "solid-js/web";

import App from "./App.tsx";

export const render = () => renderToString(() => <App />);
`,
		},
		edits: {
			"src/index.tsx": [["import './index.css'", 'import "virtual:styleframe.css"']],
			"tsconfig.app.json": [VITE_TYPES],
		},
		types: [["tsc", "-b"]],
		serverEntry: "src/entry-server.tsx",
		mount: '<div id="root">',
	}),
	angular: {
		starter: [ANGULAR_CLI, "new", APP_DIR, "--defaults", "--ssr", "--skip-install", "--skip-git"],
		files: {
			"styleframe.config.ts": STYLEFRAME_CONFIG,
			"src/app/app.ts": `import { Component } from "@angular/core";

import IButton from "../inkline/components/button/styled/i-button";

@Component({
	selector: "app-root",
	imports: [IButton],
	template: \`<uf-i-button label="${LABEL}" color="primary" />\`,
})
export class App {}
`,
		},
		edits: {
			// Angular's build takes no plugin, so `styleframe build` writes the recipes and the stylesheet.
			"tsconfig.json": [
				[
					'"compilerOptions": {',
					'"compilerOptions": {\n    "paths": { "virtual:styleframe": ["./styleframe/index.ts"] },',
				],
			],
			"angular.json": [['"src/styles.css"', '"styleframe/index.css", "src/styles.css"']],
		},
		build: [
			["styleframe", "build"],
			["ng", "build"],
		],
		site: { dir: `dist/${APP_DIR}/browser` },
	},
	qwik: {
		starter: [CREATE_QWIK, "empty", `./${APP_DIR}`],
		overrides: ["@qwik.dev/core"],
		files: {
			"styleframe.config.ts": STYLEFRAME_CONFIG,
			"src/routes/index.tsx": `import { component$ } from "@qwik.dev/core";

import IButton from "../inkline/components/button/styled/IButton";

export default component$(() => ${JSX_BUTTON});
`,
		},
		edits: {
			"vite.config.ts": [
				[
					"import { defineConfig,",
					'import styleframe from "styleframe/plugin/vite";\nimport { defineConfig,',
				],
				["qwikVite(),", `qwikVite(), ${STYLEFRAME_PLUGIN},`],
			],
			"src/root.tsx": [['import "./global.css"', 'import "virtual:styleframe.css"']],
			"tsconfig.json": [['"include": ["src"', '"include": [".styleframe/**/*.d.ts", "src"']],
		},
		build: [
			["vite", "build"],
			["vite", "build", "--ssr", "src/entry.preview.tsx"],
			["tsc", "--noEmit"],
		],
		site: { command: ["vite", "preview"] },
	},
	astro: {
		starter: [CREATE_ASTRO, APP_DIR, "--template", "minimal", "--no-install", "--no-git", "--yes"],
		// `astro check` asks for both, and refuses TypeScript 7.
		dependencies: {
			"@astrojs/check": catalogVersion("@astrojs/check"),
			typescript: catalogVersion("ts6"),
		},
		files: {
			"styleframe.config.ts": STYLEFRAME_CONFIG,
			"astro.config.mjs": `import { defineConfig } from "astro/config";
import styleframe from "styleframe/plugin/astro";

export default defineConfig({
	integrations: [${STYLEFRAME_PLUGIN}],
});
`,
			"src/pages/index.astro": `---
import IButton from "../inkline/components/button/styled/IButton.astro";
import "virtual:styleframe.css";
---

<html lang="en">
	<head>
		<meta charset="utf-8" />
		<title>Inkline</title>
	</head>
	<body>
		${JSX_BUTTON}
	</body>
</html>
`,
		},
		edits: {
			"tsconfig.json": [['".astro/types.d.ts"', '".astro/types.d.ts", ".styleframe/**/*.d.ts"']],
		},
		build: [
			["astro", "build"],
			["astro", "check"],
		],
		site: { dir: "dist" },
	},
};

/** The Button's recipe file, as the item lays it out in an app. */
export const RECIPE_FILE = `${COMPONENTS}/IButton.styleframe.ts`;
