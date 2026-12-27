/**
 * `pnpm run test:installs`: runs the packed `inkline add button` in a monorepo installed by each
 * package manager a reader may use, from a subfolder of one of its apps, and then `inkline diff
 * button`. Every file has to land in the app as the item has it, with nothing else changed. Run
 * `pnpm run build` first.
 *
 * Each one puts the package somewhere else: npm and Yarn 1 hoist it to the root, pnpm and Bun link
 * it into the app, and Yarn 4 keeps it in a zip file, with no `node_modules`. It needs the npm
 * registry. It exits with 1 when any of them fails, and prints what failed.
 */
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { catalogVersion, packageManager, readJson, ROOT } from "@inkline/package-check/project";

import type { RegistryItem } from "./command.ts";
import { addButton, packCommand } from "./command.ts";
import { pack, startRegistry } from "./npm.ts";
import { run } from "./run.ts";

/** The framework of the app. `test:registry` runs the command in all seven. */
const FRAMEWORK = "vue";
const APP = "apps/web";
/** The folder of the app the command runs from. */
const SUBFOLDER = "src/deep";

const work = mkdtempSync(join(tmpdir(), "inkline-installs-check-"));
/** Serves the packed `@inkline/shared`, which the packed framework package depends on. */
const registry = await startRegistry([await pack("ui/shared", work)]);

interface Install {
	/** The install, as `pnpm` takes it. */
	command: Array<string>;
	/** What the package manager needs at the monorepo's root, beside its `package.json`. */
	files?: Record<string, string>;
	/** Where the install puts the package, from the monorepo's root. */
	installed: string;
	/** The `packageManager` of the monorepo, which pins pnpm. */
	packageManager?: string;
}

const HOISTED = `node_modules/@inkline/${FRAMEWORK}`;
const LINKED = `${APP}/${HOISTED}`;
const INSTALLS: Record<string, Install> = {
	npm: { command: ["dlx", "npm@11.19.1", "install"], installed: HOISTED },
	pnpm: {
		command: ["install"],
		packageManager,
		files: {
			"pnpm-workspace.yaml": JSON.stringify({
				packages: ["apps/*"],
				// The local registry serves what the workspace just packed.
				minimumReleaseAgeExclude: ["@inkline/*"],
			}),
		},
		installed: LINKED,
	},
	// Yarn 1 and Bun can serve an older tarball of the same version from their shared caches.
	"yarn 1": {
		command: ["dlx", "yarn@1.22.22", "install", "--cache-folder", join(work, "yarn-cache")],
		installed: HOISTED,
	},
	"yarn 4": {
		command: ["dlx", "--package=@yarnpkg/cli-dist@4.19.0", "yarn", "install"],
		files: {
			// With an empty lockfile, the folder is a project of its own. On CI, Yarn won't write it.
			"yarn.lock": "",
			".yarnrc.yml": JSON.stringify({
				enableImmutableInstalls: false,
				enableGlobalCache: false,
				npmScopes: { inkline: { npmRegistryServer: registry.url } },
				unsafeHttpWhitelist: ["127.0.0.1"],
				// As in the pnpm monorepo: what the workspace just packed is minutes old.
				npmPreapprovedPackages: ["@inkline/*"],
			}),
		},
		installed: ".pnp.cjs",
	},
	bun: {
		command: ["dlx", "--allow-build=bun", "bun@1.4.5", "install", "--cache-dir", join(work, "bun")],
		installed: LINKED,
	},
};

let failed = false;
try {
	const inkline = await packCommand(work);
	const { tarball } = await pack(`ui/${FRAMEWORK}`, work);
	const item = readJson<RegistryItem>(join(ROOT, "ui", FRAMEWORK, "dist/registry/button.json"));
	for (const [name, install] of Object.entries(INSTALLS)) {
		const root = join(work, name.replace(" ", "-"));
		const problems: Array<string> = [];
		try {
			setUp(root, tarball, install);
			await run("pnpm", install.command, root);
			if (!existsSync(join(root, install.installed))) {
				problems.push(
					`the install didn't write ${install.installed}, so this checks another layout`,
				);
			}
			const added = await addButton(inkline, item, { root, project: APP, cwd: SUBFOLDER });
			problems.push(...added.problems);
		} catch (error) {
			problems.push((error as Error).message);
		}
		console.log(`${problems.length === 0 ? "pass" : "FAIL"} ${name}`);
		for (const problem of problems) {
			console.log(`  - ${problem}`);
		}
		failed ||= problems.length > 0;
	}
} finally {
	registry.server.close();
	rmSync(work, { recursive: true, force: true });
}
process.exitCode = failed ? 1 : 0;

/** Writes a monorepo with one app, which has the packed package. */
function setUp(root: string, tarball: string, install: Install): void {
	const monorepo: Record<string, string> = {
		"package.json": JSON.stringify({
			name: "monorepo",
			private: true,
			workspaces: ["apps/*"],
			packageManager: install.packageManager,
		}),
		[`${APP}/package.json`]: JSON.stringify({
			name: "web",
			version: "0.0.0",
			private: true,
			dependencies: { [`@inkline/${FRAMEWORK}`]: `file:${tarball}`, vue: catalogVersion("vue") },
		}),
		[`${APP}/${SUBFOLDER}/index.ts`]: "",
		// npm, pnpm, Yarn 1 and Bun read it. Yarn 4 has its own file.
		".npmrc": `@inkline:registry=${registry.url}\n`,
		...install.files,
	};
	for (const [file, content] of Object.entries(monorepo)) {
		mkdirSync(dirname(join(root, file)), { recursive: true });
		writeFileSync(join(root, file), content);
	}
}
