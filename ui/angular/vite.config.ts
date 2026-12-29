import { resolve } from "node:path";

import angular from "@analogjs/vite-plugin-angular";
import styleframe from "styleframe/plugin/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		// Type checking makes a component the Angular compiler can't analyse fail the build. With it
		// off, Analog drops that error and ships the class uncompiled, with no inputs.
		angular({ tsconfig: "tsconfig.lib.json", disableTypeChecking: false }),
		styleframe({
			entry: resolve(__dirname, "../components/styleframe.config.ts"),
			include: [resolve(__dirname, "../components/src/**/*.styleframe.ts")],
		}),
		{
			// Analog defines `ngDevMode` as `false` in a production build, which drops the components'
			// development warnings before an app can run them. This defines it as itself, so the app's
			// build decides. It runs after Analog's plugin, so this value wins, and only in a build,
			// since Vitest can't load a define that names itself. A module can't read `isDev`, so
			// `toast()` and `confirmDialog()` read `process.env.NODE_ENV`, which Angular's builds don't write:
			// it's written here as the answer to `ngDevMode`, which the app's build gives.
			name: "inkline:keep-ng-dev-mode",
			apply: "build",
			enforce: "post",
			config: () => ({
				define: {
					ngDevMode: "ngDevMode",
					"process.env.NODE_ENV":
						'(typeof ngDevMode === "undefined" || ngDevMode ? "development" : "production")',
				},
			}),
		},
	],
	build: {
		target: "es2022",
		lib: {
			entry: {
				index: "src/index.ts",
				styled: "src/styled.ts",
			},
			formats: ["es"],
			fileName: (_format, entryName) => `fesm2022/${entryName}.mjs`,
			cssFileName: "index",
		},
		rollupOptions: {
			external: [/^@inkline\//, /^@styleframe\/runtime/, "@floating-ui/dom", /^@angular\//],
			output: {
				chunkFileNames: "fesm2022/[name]-[hash].mjs",
				// Without `compress`, which writes a long list of strings as `"a.b.c".split(".")`. An
				// app's Angular build reads a component's inputs from this file, and fails on one that
				// isn't an array literal.
				minify: { compress: false, mangle: true, codegen: false },
			},
		},
	},
});
