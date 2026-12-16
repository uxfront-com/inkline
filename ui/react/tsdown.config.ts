import { defineConfig } from "tsdown";

// Runs after `vite build`, and writes only the declarations of its two entries, beside its output.
export default defineConfig({
	entry: {
		index: "../components/dist/react/index.ts",
		styled: "../components/dist/react/styled.ts",
	},
	dts: { dtsOnly: true },
	clean: false,
});
