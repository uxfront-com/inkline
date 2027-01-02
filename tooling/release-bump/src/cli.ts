/**
 * Gives `inkline` at least a minor in every release, so one version number names it. It runs before
 * `changeset version`, and writes the changeset that raises `inkline` when the pending ones don't.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

type BumpType = "none" | "patch" | "minor" | "major";

/** What this script reads of the plan `changeset status --output` writes. */
interface ReleasePlan {
	/** The pending changesets, without the ones that only name ignored packages. */
	changesets: Array<{ releases: Array<{ name: string; type: BumpType }> }>;
	/** Each package's next version, once every changeset is counted. */
	releases: Array<{ name: string; type: BumpType; newVersion: string }>;
}

const MAIN_PACKAGE = "inkline";
/** The one changeset this script owns. It starts over on each run, so a second run changes nothing. */
const CHANGESET = ".changeset/every-release-moves-inkline.md";

rmSync(CHANGESET, { force: true });
const plan = readPlan();
const publicPackages = readPublicPackages();
const bumps = plan.changesets
	.flatMap((changeset) => changeset.releases)
	.filter(({ name, type }) => type !== "none" && publicPackages.has(name));
const needed = bumps.some(({ type }) => type === "major") ? "major" : "minor";
const planned = plan.releases.find(({ name }) => name === MAIN_PACKAGE)?.type;

if (bumps.length === 0) {
	console.log(`No public package is pending, so \`${MAIN_PACKAGE}\` gets no added bump.`);
} else if (planned === needed) {
	console.log(`\`${MAIN_PACKAGE}\` already gets a ${needed}.`);
} else {
	const summary = summarize(new Set(bumps.map(({ name }) => name)));
	writeFileSync(CHANGESET, `---\n"${MAIN_PACKAGE}": ${needed}\n---\n\n${summary}\n`);
	console.log(`\`${MAIN_PACKAGE}\` gets a ${needed}: ${summary}`);
}

/** What `changeset version` would do now, from Changesets itself. */
function readPlan(): ReleasePlan {
	const folder = mkdtempSync(join(tmpdir(), "inkline-release-plan-"));
	try {
		const file = join(folder, "plan.json");
		execFileSync("changeset", ["status", "--output", file], { stdio: "inherit" });
		return JSON.parse(readFileSync(file, "utf8")) as ReleasePlan;
	} finally {
		rmSync(folder, { recursive: true, force: true });
	}
}

function readPublicPackages(): Set<string> {
	const output = execFileSync("pnpm", ["ls", "--recursive", "--depth=-1", "--json"], {
		encoding: "utf8",
	});
	const packages = JSON.parse(output) as Array<{ name: string; private: boolean }>;
	return new Set(packages.filter((entry) => !entry.private).map(({ name }) => name));
}

/** The changelog entry of `inkline`, which names the packages that changed and their versions. */
function summarize(changed: Set<string>): string {
	const others = plan.releases
		.filter(({ name }) => name !== MAIN_PACKAGE && changed.has(name))
		.map(({ name, newVersion }) => `\`${name}\` ${newVersion}`)
		.toSorted();
	if (others.length === 0) {
		return `Move \`${MAIN_PACKAGE}\` to a new minor, as every Inkline release does.`;
	}
	const list = new Intl.ListFormat("en").format(others);
	return `Ship with ${list}. The changelog of each package says what changed in it.`;
}
