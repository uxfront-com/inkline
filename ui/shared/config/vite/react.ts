import react from "@vitejs/plugin-react";
import type { UserConfig } from "vite";

import { entries } from "../entries.ts";
import { EXTERNAL, recipes } from "./library.ts";

/** The Vite build of a React package, from its folder. */
export function viteConfig(dir: string): UserConfig {
	return {
		root: dir,
		plugins: [react(), recipes(dir)],
		// The components' outputs sit under `ui/components`, whose `tsconfig.json` sets Unframework's JSX
		// import source for the `.uf.tsx` sources. Vite would apply it to React's output too.
		oxc: { jsx: { runtime: "automatic", importSource: "react" } },
		build: {
			lib: {
				entry: entries(dir, "./src"),
				formats: ["es"],
				fileName: (_format, entryName) => `${entryName}.js`,
				cssFileName: "index",
			},
			rollupOptions: {
				external: [...EXTERNAL, "react", "react-dom", /^react\//, /^react-dom\//],
			},
		},
	};
}
