/**
 * The fresh project each framework's package is installed into: its dependencies, beside the
 * package's tarball, its files, the commands that type-check it, and the command that renders on a
 * server and prints what it rendered, as `Renders` in JSON.
 */

/** A `tsconfig.json`, as the fixtures write it. */
export interface TsConfig {
	extends?: string;
	compilerOptions: Record<string, string | boolean | Array<string>>;
	include: Array<string>;
	exclude?: Array<string>;
}

export interface Fixture {
	/**
	 * Each dependency, by the `catalog:` key its version comes from (`ts6` for TypeScript 6). Under
	 * another name, it's an alias of the key's package.
	 */
	dependencies: Record<string, string>;
	/** `compilerOptions` beside the shared ones, for the type check. */
	compilerOptions?: TsConfig["compilerOptions"];
	/** The project's own `tsconfig.json`, in place of the shared one. */
	tsconfig?: TsConfig;
	/** Where the file generated from `api.json` goes. */
	checkFile?: string;
	/** Files beside `check.ts`, `package.json` and `tsconfig.json`, by path. */
	files: Record<string, string>;
	/** Each type-check command, run with `pnpm exec`. */
	types: Array<Array<string>>;
	/** The server render, run with `pnpm exec`, which prints `Renders` as JSON on its last line. */
	server: Array<string>;
	/** The files the server command writes each render to, when it doesn't print them. */
	serverOutput?: { buttons: Array<string>; toasters: Array<string> };
}

/**
 * What the server command renders: a base and a styled Button, then the base Toaster twice, as two
 * requests. Where the package exports `toast()`, the first request calls it with the secret text
 * first, and `id` is the ID of the handle it returned.
 */
export interface Renders {
	buttons: Array<string>;
	toasters: Array<string>;
	id?: string;
}

const LABEL = "Save";

/**
 * A Node script that imports `render` from `lib`, renders a base and a styled Button, then raises a
 * toast with the secret and renders the Toaster twice, as two requests, and prints them as `Renders`.
 */
function nodeRender(pkg: string, secret: string, imports: string, render: string): string {
	return `${imports}
import { IButtonBase, IToasterBase, toast } from "${pkg}";
import { IButton } from "${pkg}/styled";

const render = ${render};
const buttons = [await render(IButtonBase), await render(IButton)];
const { id } = toast(${JSON.stringify(secret)});
const toasters = [await render(IToasterBase), await render(IToasterBase)];
console.log(JSON.stringify({ buttons, toasters, id }));
`;
}

/** `secret` is the text the server raises a toast with, which no render may hold. */
export function fixture(framework: string, pkg: string, secret: string): Fixture {
	switch (framework) {
		case "react":
			return {
				dependencies: {
					react: "react",
					"react-dom": "react-dom",
					"@types/react": "@types/react",
					typescript: "typescript",
				},
				compilerOptions: { jsx: "react-jsx" },
				files: {
					"server.mjs": nodeRender(
						pkg,
						secret,
						'import { createElement } from "react";\nimport { renderToString } from "react-dom/server";',
						`(component) => renderToString(createElement(component, { label: "${LABEL}" }))`,
					),
				},
				types: [["tsc", "-p", "."]],
				server: ["node", "server.mjs"],
			};
		case "vue":
			return {
				dependencies: { vue: "vue", typescript: "typescript" },
				files: {
					"server.mjs": nodeRender(
						pkg,
						secret,
						'import { createSSRApp, h } from "vue";\nimport { renderToString } from "vue/server-renderer";',
						`(component) => renderToString(createSSRApp({ render: () => h(component, { label: "${LABEL}" }) }))`,
					),
				},
				types: [["tsc", "-p", "."]],
				server: ["node", "server.mjs"],
			};
		case "svelte":
			return {
				dependencies: { svelte: "svelte", typescript: "typescript" },
				files: {
					"server.mjs": nodeRender(
						pkg,
						secret,
						'import { render as renderSvelte } from "svelte/server";',
						`(component) => renderSvelte(component, { props: { label: "${LABEL}" } }).body`,
					),
				},
				types: [["tsc", "-p", "."]],
				server: ["node", "server.mjs"],
			};
		case "solid":
			return {
				dependencies: { "solid-js": "solid-js", typescript: "typescript" },
				compilerOptions: { jsx: "preserve", jsxImportSource: "solid-js" },
				files: {
					"server.mjs": nodeRender(
						pkg,
						secret,
						'import { createComponent, renderToString } from "solid-js/web";',
						`(component) => renderToString(() => createComponent(component, { label: "${LABEL}" }))`,
					),
				},
				types: [["tsc", "-p", "."]],
				server: ["node", "server.mjs"],
			};
		case "angular":
			return angular(pkg, secret);
		case "qwik":
			return qwik(pkg, secret);
		case "astro":
			return astro(pkg);
		default:
			throw new Error(`no fixture for the ${framework} package`);
	}
}

/**
 * Angular: TypeScript 7 checks `check.ts`, and `ngc`, on TypeScript 6 as Angular's compiler needs,
 * compiles a standalone component whose template uses both Buttons, with `strictTemplates`. The
 * server render is `ui/angular/test/render.test.ts`'s, with the JIT compiler, and renders each
 * component as an app of its own, so each is a request of its own.
 */
function angular(pkg: string, secret: string): Fixture {
	const angularPackages = [
		"@angular/common",
		"@angular/compiler",
		"@angular/compiler-cli",
		"@angular/core",
		"@angular/platform-browser",
		"@angular/platform-server",
	];
	return {
		dependencies: {
			...Object.fromEntries(angularPackages.map((name) => [name, name])),
			rxjs: "rxjs",
			tslib: "tslib",
			// `ngc` loads `typescript`, which has to be 6. TypeScript 7 runs under its own name.
			typescript: "ts6",
			typescript7: "typescript",
		},
		compilerOptions: { experimentalDecorators: true },
		files: {
			"app.ts": `import { Component } from "@angular/core";
import { IButtonBase } from "${pkg}";
import { IButton } from "${pkg}/styled";

@Component({
	selector: "app-root",
	imports: [IButtonBase, IButton],
	template: \`<uf-i-button-base label="${LABEL}"></uf-i-button-base><uf-i-button label="${LABEL}"></uf-i-button>\`,
})
export class App {}
`,
			"tsconfig.ngc.json": JSON.stringify({
				extends: "./tsconfig.json",
				files: ["app.ts"],
				compilerOptions: { noEmit: false, outDir: "out" },
				angularCompilerOptions: { strictTemplates: true },
			}),
			"server.mjs": `import "@angular/compiler";
import { Component, provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";
import { IButtonBase, IToasterBase, toast } from "${pkg}";
import { IButton } from "${pkg}/styled";

async function render(component, selector) {
	const Host = Component({
		selector: "test-host",
		imports: [component],
		template: \`<\${selector} label="${LABEL}"></\${selector}>\`,
	})(class {});
	return renderApplication(
		(context) =>
			bootstrapApplication(
				Host,
				{ providers: [provideZonelessChangeDetection(), provideServerRendering()] },
				context,
			),
		{ document: "<!DOCTYPE html><html><head></head><body><test-host></test-host></body></html>" },
	);
}

const buttons = [
	await render(IButtonBase, "uf-i-button-base"),
	await render(IButton, "uf-i-button"),
];
const { id } = toast(${JSON.stringify(secret)});
const toasters = [
	await render(IToasterBase, "uf-i-toaster-base"),
	await render(IToasterBase, "uf-i-toaster-base"),
];
console.log(JSON.stringify({ buttons, toasters, id }));
`,
		},
		types: [
			["node", "node_modules/typescript7/bin/tsc", "-p", "."],
			["ngc", "-p", "tsconfig.ngc.json"],
		],
		server: ["node", "server.mjs"],
	};
}

/** Qwik renders on a server only through its optimizer, so the render runs under Vite with `qwikVite()`. */
function qwik(pkg: string, secret: string): Fixture {
	return {
		dependencies: {
			"@qwik.dev/core": "@qwik.dev/core",
			vite: "vite",
			typescript: "typescript",
			// Qwik's declarations name Vite's, which name Node's.
			"@types/node": "@types/node",
		},
		compilerOptions: { jsx: "react-jsx", jsxImportSource: "@qwik.dev/core", types: ["node"] },
		files: {
			"src/render.tsx": `import { renderToString } from "@qwik.dev/core/server";
import { IButtonBase, IToasterBase, toast } from "${pkg}";
import { IButton } from "${pkg}/styled";

const render = async (node: unknown) =>
	(await renderToString(node as never, { containerTagName: "div", qwikLoader: "never" })).html;

export default async () => {
	const buttons = [
		await render(<IButtonBase label="${LABEL}" />),
		await render(<IButton label="${LABEL}" />),
	];
	const { id } = toast(${JSON.stringify(secret)});
	const toasters = [await render(<IToasterBase />), await render(<IToasterBase />)];
	return { buttons, toasters, id };
};
`,
			"server.mjs": `import { qwikVite } from "@qwik.dev/core/optimizer";
import { createServer } from "vite";

const server = await createServer({
	configFile: false,
	logLevel: "error",
	appType: "custom",
	server: { middlewareMode: true, hmr: false, ws: false },
	plugins: [
		qwikVite({ client: { input: "./src/render.tsx" }, ssr: { input: "./src/render.tsx" } }),
	],
});
try {
	const { default: render } = await server.ssrLoadModule("./src/render.tsx");
	console.log(JSON.stringify(await render()));
} finally {
	await server.close();
}
// Qwik's optimizer keeps the process alive after the server closes.
process.exit();
`,
		},
		types: [["tsc", "-p", "."]],
		server: ["node", "server.mjs"],
	};
}

/**
 * Astro: `astro check`, which refuses TypeScript 7, on a page with both Buttons and the Toaster, then
 * `astro build`, which renders each page once, so a second page with the Toaster is a second request.
 * Astro has no `toast()`.
 */
function astro(pkg: string): Fixture {
	return {
		dependencies: { astro: "astro", "@astrojs/check": "@astrojs/check", typescript: "ts6" },
		files: {
			"astro.config.mjs": "export default {};\n",
			"src/pages/index.astro": `---
import { IButtonBase, IToasterBase } from "${pkg}";
import { IButton } from "${pkg}/styled";
---

<IButtonBase label="${LABEL}" />
<IButton label="${LABEL}" />
<IToasterBase />
`,
			"src/pages/again.astro": `---
import { IToasterBase } from "${pkg}";
---

<IToasterBase />
`,
			"src/env.d.ts": '/// <reference types="astro/client" />\n',
		},
		tsconfig: {
			extends: "astro/tsconfigs/strict",
			compilerOptions: { skipLibCheck: false },
			include: ["src"],
		},
		checkFile: "src/check.ts",
		types: [["astro", "check"]],
		server: ["astro", "build"],
		serverOutput: {
			buttons: ["dist/index.html"],
			toasters: ["dist/index.html", "dist/again/index.html"],
		},
	};
}
