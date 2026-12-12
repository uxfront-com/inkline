import { defineConfig } from "tsdown";

// Runs after `ngc -p tsconfig.types.json`, and bundles the declarations it writes to `dist/.ngc/` into
// one file per entry, beside the Vite build's output.
export default defineConfig({
	entry: {
		index: "./dist/.ngc/index.d.ts",
		styled: "./dist/.ngc/styled.d.ts",
	},
	dts: { dtsOnly: true, tsconfig: "tsconfig.types.json", resolver: "tsc" },
	deps: { neverBundle: [/^@angular\//] },
	clean: false,
});
