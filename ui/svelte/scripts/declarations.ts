/**
 * Writes the declarations of every Svelte component in Unframework's output to `dist/.svelte2tsx/`,
 * through svelte2tsx's `emitDts`, which `@sveltejs/package` uses too. tsdown bundles them next
 * (`tsdown.config.ts`), and the build deletes the folder.
 *
 * `pnpm --filter @inkline/svelte build` runs it after `vite build`, from the package's own folder, and
 * so does Inkline Pro's.
 */
import { createRequire } from "node:module";
import { resolve } from "node:path";

import { emitDts } from "svelte2tsx";

const ROOT = process.cwd();

await emitDts({
	libRoot: resolve(ROOT, "../components/dist/svelte"),
	declarationDir: resolve(ROOT, "dist/.svelte2tsx"),
	svelteShimsPath: createRequire(import.meta.url).resolve("svelte2tsx/svelte-shims-v4.d.ts"),
	tsconfig: resolve(ROOT, "tsconfig.json"),
});
