import { defineConfig } from "tsdown";

// Runs after `vite build`, which writes the stylesheet and the recipe module this copies (see
// `vite.config.ts`). `scripts/recipe-imports.ts` runs next, over what this writes.
export default defineConfig({
	entry: {
		index: "../components/dist/astro/index.ts",
		headless: "../components/dist/astro/headless.ts",
	},
	deps: { neverBundle: [/\.astro$/, /^@inkline\//] },
	copy: [
		// The `.astro` components, with the type modules their frontmatter imports.
		{ from: "../components/dist/astro/components", to: "dist" },
		{ from: "../components/dist/astro/recipes.ts", to: "dist" },
		// The Unframework helpers the components import, like `_unframework/scopeAttributes`.
		{ from: "../components/dist/astro/_unframework", to: "dist" },
		{ from: "./.styleframe/css/index.css", to: "dist/" },
		{ from: "./.styleframe/css/styleframe.js", to: "dist/" },
	],
});
