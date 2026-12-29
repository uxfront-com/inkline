import { defineConfig } from "@uxfront/unframework/config";

import config from "./unframework.config.ts";

/** The free components, from `srcDir`. */
const FREE = "../../../ui/components/src/components/*";

// The build. The components here render free ones, which stay in the `@inkline/<framework>` beside
// `@inkline-pro/<framework>`. The tests read `unframework.config.ts` and compile the free sources, so
// they need no build.
export default defineConfig({
	targets: config.targets,
	srcDir: config.srcDir,
	outDir: config.outDir,
	package: config.package,
	imports: {
		[`${FREE}/headless/*.uf.tsx`]: "@inkline/{target}",
		[`${FREE}/styled/*.uf.tsx`]: "@inkline/{target}/styled",
	},
});
