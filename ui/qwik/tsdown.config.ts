import { defineConfig } from "tsdown";

// Runs after `vite build`, and writes only the declarations of its two entries, beside its output.
export default defineConfig({
	entry: {
		index: "../components/dist/qwik/index.ts",
		styled: "../components/dist/qwik/styled.ts",
	},
	dts: { dtsOnly: true },
	clean: false,
});
