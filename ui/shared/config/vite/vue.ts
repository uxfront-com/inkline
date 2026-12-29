import vue from "@vitejs/plugin-vue";
import type { UserConfig } from "vite";

import { entries } from "../entries.ts";
import { EXTERNAL, recipes } from "./library.ts";

/** The Vite build of a Vue package, from its folder. */
export function viteConfig(dir: string): UserConfig {
	return {
		root: dir,
		plugins: [vue(), recipes(dir)],
		build: {
			lib: {
				entry: entries(dir, "./src"),
				formats: ["es"],
				fileName: (_format, entryName) => `${entryName}.js`,
				cssFileName: "index",
			},
			rollupOptions: {
				external: [...EXTERNAL, "vue"],
			},
		},
	};
}
