/** The reader's project: where it is, which `@inkline/<framework>` it has, and what installs it. */
// The default import, since Yarn's `.pnp.cjs` patches this object to read its zip files. A named
// import keeps the function it had before.
import fs from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

import { fail } from "./fail.ts";

const FRAMEWORKS = ["react", "vue", "svelte", "solid", "angular", "qwik", "astro"];

/** What each package manager adds a package with, by the lockfile it writes. */
const ADD_COMMANDS: Record<string, string> = {
	"pnpm-lock.yaml": "pnpm add",
	"yarn.lock": "yarn add",
	"bun.lock": "bun add",
	"bun.lockb": "bun add",
	"package-lock.json": "npm install",
	"npm-shrinkwrap.json": "npm install",
};
const DEFAULT_ADD_COMMAND = "npm install";

interface Manifest {
	dependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
	optionalDependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
}

export interface Project {
	/** The folder of the nearest `package.json`. */
	dir: string;
	/** The path of that `package.json`. */
	manifest: string;
	/** Every package it lists, in any of its four fields. */
	packages: Set<string>;
}

export function findProject(cwd: string): Project {
	const manifest = findUp("package.json", cwd);
	if (!manifest) {
		fail(`there's no package.json in ${cwd} or any folder above it. Run this inside your project.`);
	}
	const { dependencies, devDependencies, optionalDependencies, peerDependencies } =
		readJson<Manifest>(manifest);
	return {
		dir: dirname(manifest),
		manifest,
		packages: new Set(
			Object.keys({
				...dependencies,
				...devDependencies,
				...optionalDependencies,
				...peerDependencies,
			}),
		),
	};
}

/** The project's `@inkline/<framework>`, or the one `requested` names when it lists several. */
export function findLibrary(project: Project, requested?: string): string {
	const listed = FRAMEWORKS.filter((name) => project.packages.has(`@inkline/${name}`));
	const [first] = listed;
	if (!first) {
		fail(
			`${project.manifest} lists no @inkline/<framework> package. Install the one for your framework (${FRAMEWORKS.join(", ")}), like:\n${installLine(project, ["@inkline/react"])}`,
		);
	}
	if (requested !== undefined) {
		if (!listed.includes(requested)) {
			fail(
				`${project.manifest} doesn't list @inkline/${requested}. Pass --framework ${listed.join(" or --framework ")}.`,
			);
		}
		return `@inkline/${requested}`;
	}
	if (listed.length > 1) {
		fail(
			`${project.manifest} lists ${listed.map((name) => `@inkline/${name}`).join(" and ")}. Pass --framework ${listed.join(" or --framework ")}.`,
		);
	}
	return `@inkline/${first}`;
}

/** A command the reader can paste. The quotes keep a shell from reading the `^` of a range. */
export function installLine(project: Project, packages: Array<string>): string {
	const lockfile = findLockfile(project);
	const command = lockfile ? ADD_COMMANDS[basename(lockfile)] : DEFAULT_ADD_COMMAND;
	return `${command} ${packages.map((name) => `"${name}"`).join(" ")}`;
}

/** The nearest lockfile, which says what package manager the project uses. */
export function findLockfile(project: Project): string | undefined {
	return foldersUp(project.dir)
		.flatMap((dir) => Object.keys(ADD_COMMANDS).map((name) => join(dir, name)))
		.find((file) => fs.existsSync(file));
}

/** The nearest file with this name, in a folder or above it. */
export function findUp(name: string, from: string): string | undefined {
	return foldersUp(from)
		.map((dir) => join(dir, name))
		.find((file) => fs.existsSync(file));
}

/** A folder and each one above it, nearest first. */
function foldersUp(from: string): Array<string> {
	const dirs = [resolve(from)];
	for (let dir = resolve(from); dir !== dirname(dir); dir = dirname(dir)) {
		dirs.push(dirname(dir));
	}
	return dirs;
}

export function readJson<T>(file: string): T {
	let json: unknown;
	try {
		// An editor on Windows can start a file with a byte order mark, which npm reads past too.
		json = JSON.parse(fs.readFileSync(file, "utf8").replace(/^﻿/, ""));
	} catch (error) {
		fail(`can't read ${file}: ${(error as Error).message}`);
	}
	if (typeof json !== "object" || json === null) {
		fail(`can't read ${file}: it doesn't hold a JSON object.`);
	}
	return json as T;
}
