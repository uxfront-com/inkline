import { defineConfig } from "tsdown";

// The page's state, and each config file on its own, so a build loads only the tools it uses. The
// tsconfig files ship from `config/tsconfig/` as they are: Angular's compiler looks for one at the path
// `extends` names and never reads `exports`, so a copy elsewhere would lose its options in silence.
export default defineConfig({
	entry: { index: "./src/index.ts", "config/*": "./config/**/*.ts" },
	// The manifest names its types only under `publishConfig`, which tsdown doesn't read.
	dts: true,
});
