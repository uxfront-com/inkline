import { defineConfig } from "tsdown";

// Runs after `vite build`, and writes only the declarations of its two entries, beside its output,
// through vue-tsc.
export default defineConfig({
	entry: {
		index: "../components/dist/vue/index.ts",
		styled: "../components/dist/vue/styled.ts",
	},
	dts: { dtsOnly: true, tsc: { vue: true } },
	// Vue's own types, which its declarations name through `vue`'s re-exports, stay imports.
	deps: { neverBundle: [/^vue$/, /^@vue\//] },
	clean: false,
});
