import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

// Build tests. Separate from the default `vitest run` because they
// read `.output/` off disk and so need a prior `nuxt build`; invoked via the
// `test:build` script from the Build Website job, against the artifact that job
// just produced.
//
// `root` is pinned here so the run resolves the same way whether it is invoked
// from this directory or from the workspace root with `--config`.
export default defineConfig({
	root: fileURLToPath(new URL(".", import.meta.url)),
	test: {
		include: ["test/**/*.build.test.ts"],
		// Several tests read the whole site, and the first read after a `generate`
		// can take longer than Vitest's default 5 seconds.
		testTimeout: 60_000,
	},
});
