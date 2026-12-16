import { defineConfig } from "@uxfront/unframework/config";

import config from "./unframework.config.ts";

// The second build, for the registry: the styled components again, with each base component
// imported from `@inkline/<framework>` in place of its own output. `scripts/registry.ts` writes the
// items from it, so the files a project copies name a package it can install.
export default defineConfig({
	targets: config.targets,
	srcDir: config.srcDir,
	outDir: "dist-registry",
	package: config.package,
	imports: { "components/*/headless/*.uf.tsx": "@inkline/{target}" },
});
