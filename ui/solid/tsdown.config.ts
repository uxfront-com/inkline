import { defineConfig } from "tsdown";

// Runs after `vite build`, and writes only the declarations of its two entries, beside its output.
export default defineConfig({
	entry: {
		index: "../components/dist/solid/index.ts",
		styled: "../components/dist/solid/styled.ts",
	},
	dts: { dtsOnly: true },
	clean: false,
});
