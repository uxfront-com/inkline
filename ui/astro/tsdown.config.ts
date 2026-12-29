import { defineConfig } from "tsdown";

// Runs after `vite build`, which writes the stylesheet and the recipe module this copies (see
// `vite.config.ts`). `scripts/recipe-imports.ts` runs next, over what this writes.
export default defineConfig({
	entry: {
		index: "../components/dist/astro/index.ts",
		styled: "../components/dist/astro/styled.ts",
	},
	deps: { neverBundle: [/\.astro$/, /^@inkline\//] },
	copy: [
		// The `.astro` components, with the type modules their frontmatter imports.
		{ from: "../components/dist/astro/components", to: "dist" },
		{ from: "../components/dist/astro/recipes.ts", to: "dist" },
		// The listbox's rows, which the Select and the Combobox draw their options and groups from on
		// the server too.
		{ from: "../components/dist/astro/options/listbox.ts", to: "dist/options" },
		// The Unframework helpers the components import, like `_unframework/scopeAttributes`.
		{ from: "../components/dist/astro/_unframework", to: "dist" },
		{ from: "./.styleframe/css/index.css", to: "dist/" },
		{ from: "./.styleframe/css/styleframe.js", to: "dist/" },
	],
});
