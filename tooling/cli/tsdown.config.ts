import { defineConfig } from "tsdown";

// The oldest Node the manifest's `engines` allows. The bundle holds the whole command, since the
// package has no dependencies.
export default defineConfig({
	entry: { cli: "./src/cli.ts" },
	platform: "node",
	target: "node22",
});
