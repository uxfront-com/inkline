import { deepStrictEqual } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { readFamilies } from "./families.ts";

await test("reads the families that have a family.ts, in name order", async () => {
	const root = mkdtempSync(join(tmpdir(), "inkline-families-"));
	try {
		const files = {
			"toast/family.ts": 'export default { types: ["ToastType"] as Array<string> };\n',
			"button/types.ts": "export type A = string;\n",
			"alert/family.ts": 'export default { parts: { IAlert: ["IAlertItem"] } };\n',
			"toast/examples/family.ts": "export default {};\n",
		};
		for (const [file, content] of Object.entries(files)) {
			mkdirSync(dirname(join(root, file)), { recursive: true });
			writeFileSync(join(root, file), content);
		}
		deepStrictEqual(await readFamilies(root), [
			{ name: "alert", parts: { IAlert: ["IAlertItem"] } },
			{ name: "toast", types: ["ToastType"] },
		]);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});
