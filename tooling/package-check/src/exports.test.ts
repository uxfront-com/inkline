import { describe, expect, it } from "vitest";

import { CONDITION_SETS, resolveExport, side } from "./exports.ts";

// `solid-js/web`'s map, as the `solid-js@1.9` tarball's `package.json` orders it.
const solidWeb = {
	"./web": {
		worker: { types: "./web/types/index.d.ts", import: "./web/dist/server.js" },
		browser: {
			development: { import: "./web/dist/dev.js" },
			types: "./web/types/index.d.ts",
			import: "./web/dist/web.js",
		},
		deno: { import: "./web/dist/server.js" },
		node: { import: "./web/dist/server.js" },
		development: { import: "./web/dist/dev.js" },
		types: "./web/types/index.d.ts",
		import: "./web/dist/web.js",
	},
};

describe("resolveExport", () => {
	it("takes the first key in the set, in the map's order", () => {
		const sides = Object.fromEntries(
			Object.entries(CONDITION_SETS).map(([name, conditions]) => [
				name,
				side(resolveExport(solidWeb, "./web", conditions) ?? ""),
			]),
		);
		expect(sides).toEqual({
			"Node SSR": "server",
			"Vite client": "client",
			"Cloudflare workerd": "server",
			Deno: "server",
			"neutral bundler": "client",
		});
	});

	it("reads a string `exports` as the root entry only", () => {
		expect(resolveExport("./dist/index.js", ".", ["import"])).toBe("./dist/index.js");
		expect(resolveExport("./dist/index.js", "./styled", ["import"])).toBeUndefined();
	});

	it("goes on to the next key when a nested object matches nothing", () => {
		const exports = { ".": { browser: { development: "./dev.js" }, default: "./prod.js" } };
		expect(resolveExport(exports, ".", ["browser"])).toBe("./prod.js");
	});
});
