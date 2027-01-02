import { execFileSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const CLI = join(import.meta.dirname, "cli.ts");
/** Each test starts Git, pnpm and Changesets several times, which outlasts Vitest's five seconds on a busy machine. */
const TIMEOUT = 60_000;

/** The fixture's packages by folder, at the versions every test starts from. */
const PACKAGES = {
	"tooling/cli": { name: "inkline", version: "3.1.0" },
	"ui/react": { name: "@inkline/react", version: "0.4.0" },
	"ui/theme": { name: "@inkline/theme", version: "0.4.0" },
	"pro/react": {
		name: "@inkline-pro/react",
		version: "0.1.1",
		peerDependencies: { "@inkline/react": ">=0.4.0" },
	},
	"ui/components": { name: "@inkline/components", version: "0.0.0", private: true },
	"tooling/check": { name: "@inkline/check", version: "0.0.0", private: true },
};

let root: string;

function write(path: string, content: unknown): void {
	const file = join(root, path);
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, typeof content === "string" ? content : JSON.stringify(content, null, "\t"));
}

function run(command: string, ...args: Array<string>): void {
	execFileSync(command, args, { cwd: root, stdio: "pipe" });
}

function addChangeset(id: string, bumps: Record<string, string>): void {
	const lines = Object.entries(bumps).map(([name, type]) => `"${name}": ${type}`);
	write(`.changeset/${id}.md`, `---\n${lines.join("\n")}\n---\n\nThe text of ${id}.\n`);
}

function bump(): void {
	run("node", CLI);
}

function pendingChangesets(): Array<string> {
	return readdirSync(join(root, ".changeset")).filter((file) => file.endsWith(".md"));
}

/** Runs `changeset version`, and gives the version each package ends at. */
function version(): Record<string, string> {
	run("changeset", "version");
	return Object.fromEntries(
		Object.keys(PACKAGES).map((folder) => {
			const manifest = JSON.parse(readFileSync(join(root, folder, "package.json"), "utf8")) as {
				name: string;
				version: string;
			};
			return [manifest.name, manifest.version];
		}),
	);
}

function changelog(folder: string): string {
	const file = join(root, folder, "CHANGELOG.md");
	return existsSync(file) ? readFileSync(file, "utf8") : "";
}

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "inkline-release-"));
	write("package.json", { name: "fixture", version: "0.0.0", private: true });
	write("pnpm-workspace.yaml", "packages:\n  - pro/*\n  - tooling/*\n  - ui/*\n");
	write(".changeset/config.json", {
		changelog: "@changesets/cli/changelog",
		access: "public",
		baseBranch: "main",
		privatePackages: { version: true, tag: false },
		ignore: ["@inkline/components"],
	});
	for (const [folder, manifest] of Object.entries(PACKAGES)) {
		write(`${folder}/package.json`, manifest);
	}
	// Changesets compares the working tree with `main`.
	run("git", "init", "--quiet", "--initial-branch=main");
	run("git", "add", ".");
	run("git", "config", "user.name", "Test");
	run("git", "config", "user.email", "test@example.com");
	run("git", "config", "commit.gpgsign", "false");
	run("git", "commit", "--quiet", "--message=Fixture");
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("the version of inkline", { timeout: TIMEOUT }, () => {
	it.each(["@inkline/react", "@inkline-pro/react"])("gets a minor when %s gets a patch", (name) => {
		addChangeset("fix", { [name]: "patch" });
		bump();
		expect(version()["inkline"]).toBe("3.2.0");
	});

	it("gets a major when any public package has a major changeset, at 0.x too", () => {
		addChangeset("fix", { "@inkline/react": "patch" });
		addChangeset("break", { "@inkline-pro/react": "major" });
		bump();
		expect(version()["inkline"]).toBe("4.0.0");
	});

	it("gets a minor when its own patch is all that's pending", () => {
		addChangeset("fix", { inkline: "patch" });
		bump();
		expect(version()["inkline"]).toBe("3.2.0");
		expect(changelog("tooling/cli")).toContain("The text of fix.");
	});

	it.each([
		["minor", "3.2.0"],
		["major", "4.0.0"],
	])("keeps a %s someone gave it, with nothing added", (type, expected) => {
		addChangeset("own", { inkline: type });
		addChangeset("fix", { "@inkline/react": "minor" });
		bump();
		expect(pendingChangesets()).toEqual(["fix.md", "own.md"]);
		expect(version()["inkline"]).toBe(expected);
	});

	it("is raised once when its own changeset bumps it by less", () => {
		addChangeset("own", { inkline: "minor" });
		addChangeset("break", { "@inkline/react": "major" });
		bump();
		expect(version()["inkline"]).toBe("4.0.0");
		expect(changelog("tooling/cli").match(/^## /gm)).toHaveLength(1);
		expect(changelog("tooling/cli")).toContain("The text of own.");
	});

	it.each([
		["a private package", { "@inkline/check": "minor" }],
		["an ignored package", { "@inkline/components": "minor" }],
		["a public package with no bump", { "@inkline/react": "none" }],
	])("stays when the only changeset is for %s", (_, bumps) => {
		addChangeset("internal", bumps);
		bump();
		expect(pendingChangesets()).toEqual(["internal.md"]);
		expect(version()["inkline"]).toBe("3.1.0");
	});

	it("stays when nothing is pending", () => {
		bump();
		expect(pendingChangesets()).toEqual([]);
	});
});

describe("running it again", { timeout: TIMEOUT }, () => {
	it("gives the same changeset", () => {
		addChangeset("fix", { "@inkline/react": "patch" });
		bump();
		const [first] = pendingChangesets().filter((file) => file !== "fix.md");
		const text = readFileSync(join(root, ".changeset", first ?? ""), "utf8");
		bump();
		expect(pendingChangesets()).toHaveLength(2);
		expect(readFileSync(join(root, ".changeset", first ?? ""), "utf8")).toBe(text);
		expect(version()["inkline"]).toBe("3.2.0");
	});

	it("names a package whose changeset came in between", () => {
		addChangeset("fix", { "@inkline/react": "patch" });
		bump();
		addChangeset("later", { "@inkline/theme": "patch" });
		bump();
		expect(version()["inkline"]).toBe("3.2.0");
		expect(changelog("tooling/cli")).toContain("`@inkline/theme` 0.4.1");
	});
});

describe("the rest of the release", { timeout: TIMEOUT }, () => {
	it("gives every other package the version it would have got", () => {
		addChangeset("feature", { "@inkline/react": "minor", "@inkline/check": "patch" });
		addChangeset("break", { "@inkline/theme": "major" });
		bump();
		expect(version()).toEqual({
			inkline: "4.0.0",
			"@inkline/react": "0.5.0",
			"@inkline/theme": "1.0.0",
			"@inkline-pro/react": "0.1.1",
			"@inkline/components": "0.0.0",
			"@inkline/check": "0.0.1",
		});
	});

	it("names the packages that changed in the changelog of inkline", () => {
		addChangeset("fix", { "@inkline/react": "patch", "@inkline-pro/react": "minor" });
		addChangeset("internal", { "@inkline/check": "minor" });
		bump();
		version();
		expect(changelog("tooling/cli")).toContain(
			"Ship with `@inkline-pro/react` 0.2.0 and `@inkline/react` 0.4.1.",
		);
		expect(changelog("tooling/cli")).not.toContain("@inkline/check");
	});
});
