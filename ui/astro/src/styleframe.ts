// The recipe functions the styled `.astro` components import from `virtual:styleframe`. tsdown never
// runs Vite plugins, so `vite build` emits them here, from the same plugin state that writes the
// stylesheet, and the class names agree with `dist/index.css`. tsdown's `copy` lifts the output into
// `dist/styleframe.js`, and `scripts/recipe-imports.ts` points the components at it.
export * from "virtual:styleframe";
