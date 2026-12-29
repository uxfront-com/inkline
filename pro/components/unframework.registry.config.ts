import { defineConfig } from "@uxfront/unframework/config";

import { familiesIn, SOURCE_DIR, STAGE_DIR } from "./scripts/items.ts";
import config from "./unframework.config.ts";

// The second build, for the registry. A Pro item copies the free styled components it renders into a
// project too, so this compiles both from the one tree `scripts/items.ts` stages, with each base
// component imported from the package that has it.
export default defineConfig({
	targets: config.targets,
	srcDir: STAGE_DIR,
	outDir: "dist-registry",
	package: config.package,
	// The first pattern that matches wins, so Pro's families come before the free ones.
	imports: {
		...Object.fromEntries(
			familiesIn(SOURCE_DIR).map((name) => [
				`components/${name}/headless/*.uf.tsx`,
				"@inkline-pro/{target}",
			]),
		),
		"components/*/headless/*.uf.tsx": "@inkline/{target}",
	},
});
