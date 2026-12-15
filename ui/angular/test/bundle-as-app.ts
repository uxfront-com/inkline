import { fileURLToPath } from "node:url";

import { build } from "vite";
import type { Rolldown } from "vite";

// Bundles one entry of the built package the way an app does, and prints the code. The first
// argument is the entry, and the second is the app's answer to `ngDevMode`, if it gives one.
// `dev-checks.test.ts` runs it in a process of its own: Analog runs the tests in Vitest's VM pool,
// and Rolldown's native binding refuses the objects a VM context creates.

const [entry, ngDevMode] = process.argv.slice(2);

const results = (await build({
	configFile: false,
	logLevel: "silent",
	define: ngDevMode ? { ngDevMode } : {},
	build: {
		write: false,
		lib: {
			entry: fileURLToPath(new URL(`../dist/fesm2022/${entry}.mjs`, import.meta.url)),
			formats: ["es"],
		},
		rollupOptions: { external: [/^@angular\//] },
	},
})) as Array<Rolldown.RolldownOutput>;

for (const file of results.flatMap((result) => result.output)) {
	if (file.type === "chunk") {
		process.stdout.write(file.code);
	}
}
