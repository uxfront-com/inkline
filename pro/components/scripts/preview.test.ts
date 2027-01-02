import { deepStrictEqual, match } from "node:assert";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { FRAMEWORKS } from "../../../ui/components/scripts/api-report.ts";

const scriptsOf = (path: string) =>
	(
		JSON.parse(readFileSync(join(import.meta.dirname, path), "utf8")) as {
			scripts: Record<string, string>;
		}
	).scripts;

await test("builds a preview into pro/ of each framework's site", () => {
	const built = Object.entries(scriptsOf("../package.json")).filter(([name]) =>
		name.startsWith("preview:build:"),
	);
	deepStrictEqual(
		built,
		FRAMEWORKS.map((framework) => [
			`preview:build:${framework}`,
			`unframework preview build --target ${framework} --out ../../ui/components/preview-${framework}/pro`,
		]),
	);
});

// Building a framework's site empties its folder, and the full preview copies the seven sites.
await test("builds after the free previews and the full one", () => {
	const all = scriptsOf("../../../ui/components/package.json")["preview:build"] ?? "";
	match(
		all,
		/"\/\^preview:build:\/" && pnpm run preview:combine && pnpm --filter @inkline-pro\/components run preview:build$/,
	);
});
