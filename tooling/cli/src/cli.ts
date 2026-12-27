#!/usr/bin/env node
/**
 * `inkline add` and `inkline diff`: copy Inkline's styled components into a project, and show what
 * differs between the copies and where they come from: the installed package, or Inkline Pro. It asks
 * nothing, stores nothing in the project and runs no package manager.
 */
import fs from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

import { CommandError, fail } from "./fail.ts";
import type { Copy } from "./files.ts";
import { isSame, readCopies, withLf } from "./files.ts";
import type { Release } from "./items.ts";
import { findInstalled, readItems } from "./items.ts";
import { lineDiff } from "./line-diff.ts";
import { PRO_SCOPE, readProItems, registrySetup } from "./pro.ts";
import type { Project } from "./project.ts";
import { findLibrary, findProject, installLine } from "./project.ts";

const EXIT = { ok: 0, failed: 1, differs: 2 };

/** The commands of `inkline` 2, which this package replaced on npm. */
const OLD_COMMANDS = new Set(["init", "generate"]);

const USAGE = `Usage:
  inkline add <component...> [options]    Copy components into your project
  inkline diff <component...> [options]   Show what differs from the current version

Options:
  --path <dir>         Put the files in this folder, from the current one. The default is src/inkline
  --framework <name>   Pick a package, when your project lists several @inkline/<framework>
  --overwrite          With add, replace the files that differ
  --help               Show this

Environment:
  INKLINE_PRO_KEY      Your license key, for the components of Inkline Pro

Exit codes:
  0   add: every file is written or already identical. diff: every file is identical
  1   The command can't run, or a write failed
  2   add: a file that differs was left alone. diff: a file differs or is missing`;

interface Options {
	path?: string | undefined;
	framework?: string | undefined;
	overwrite?: boolean | undefined;
}

try {
	process.exitCode = await main(process.argv.slice(2));
} catch (error) {
	if (!(error instanceof CommandError)) {
		throw error;
	}
	console.error(`inkline: ${error.message}`);
	process.exitCode = EXIT.failed;
}

async function main(args: Array<string>): Promise<number> {
	const [first = ""] = args;
	if (OLD_COMMANDS.has(first)) {
		fail(`\`inkline ${first}\` is a command of Inkline 2. Run it with \`npx inkline@2 ${first}\`.`);
	}
	const { help, names, command, ...options } = readArgs(args);
	if (help) {
		console.log(USAGE);
		return EXIT.ok;
	}
	if (command !== "add" && command !== "diff") {
		fail(`${command === undefined ? "no command" : `unknown command "${command}"`}.\n\n${USAGE}`);
	}
	if (names.length === 0) {
		fail(`name at least one component, like \`inkline ${command} button\`.`);
	}
	if (command === "diff" && options.overwrite) {
		fail("`inkline diff` writes nothing, so it takes no --overwrite. Pass it to `inkline add`.");
	}
	if (options.path === "") {
		fail("--path is empty. Name a folder, like `--path src/ui`.");
	}

	const project = findProject(process.cwd());
	const library = findLibrary(project, options.framework);
	const releases = await readReleases(project, library, names);
	const copies = readCopies(releases, {
		project: project.dir,
		path: options.path === undefined ? undefined : resolve(options.path),
	});
	return command === "add" ? add(project, releases, copies, options) : diff(copies, options);
}

/**
 * The items with these names: the installed package's, then Inkline Pro's for the names it doesn't
 * have. That order makes a file both carry come from the package the project runs.
 */
async function readReleases(
	project: Project,
	library: string,
	names: Array<string>,
): Promise<Array<Release>> {
	const installed = findInstalled(project, library);
	const free = names.filter((name) => installed.names.includes(name));
	const others = [...new Set(names.filter((name) => !installed.names.includes(name)))];
	return [
		readItems(project, library, installed, free),
		...(others.length > 0
			? [await readProItems(installed, library.replace("@inkline/", ""), others)]
			: []),
	];
}

function readArgs(args: Array<string>) {
	try {
		const { values, positionals } = parseArgs({
			args,
			allowPositionals: true,
			options: {
				path: { type: "string" },
				framework: { type: "string" },
				overwrite: { type: "boolean" },
				help: { type: "boolean", short: "h" },
			},
		});
		const [command, ...names] = positionals;
		return { ...values, command, names };
	} catch (error) {
		return fail(`${(error as Error).message}\n\n${USAGE}`);
	}
}

function add(
	project: Project,
	releases: Array<Release>,
	copies: Array<Copy>,
	{ overwrite, ...options }: Options,
): number {
	const kept: Array<Copy> = [];
	const written: Array<string> = [];
	for (const copy of copies) {
		const { label, content, current } = copy;
		if (current !== undefined && isSame(current, content)) {
			console.log(`unchanged  ${label}`);
		} else if (current !== undefined && !overwrite) {
			kept.push(copy);
			console.log(`kept       ${label}`);
		} else {
			write(copy, written);
			written.push(label);
			console.log(`${current === undefined ? "added    " : "replaced "}  ${label}`);
		}
	}

	if (kept.length > 0) {
		const names = [...new Set(kept.map(({ item }) => item))];
		const sources = [...new Set(kept.map(({ source }) => source))];
		console.log(
			`\n${kept.length} ${kept.length === 1 ? "file differs" : "files differ"} from ${sources.join(" and ")}, and ${kept.length === 1 ? "was" : "were"} left alone.`,
		);
		console.log(`See what differs:   ${commandLine("diff", names, options)}`);
		console.log(`Take the new files: ${commandLine("add", names, options)} --overwrite`);
	}

	const missing = new Set(
		releases
			.flatMap(({ items }) => items)
			.flatMap(({ dependencies }) => dependencies)
			.filter((dependency) => !project.packages.has(packageName(dependency))),
	);
	if ([...missing].some((dependency) => dependency.startsWith(`${PRO_SCOPE}/`))) {
		console.log(
			"\nInkline Pro's packages come from its own registry, and need your key there too.",
		);
		console.log(registrySetup(project));
	}
	if (missing.size > 0) {
		console.log("\nYour project lacks a package these files need, and won't build until you run:");
		console.log(installLine(project, [...missing]));
	}
	return kept.length > 0 ? EXIT.differs : EXIT.ok;
}

function diff(copies: Array<Copy>, options: Options): number {
	const missing: Array<Copy> = [];
	let differs = false;
	for (const copy of copies) {
		const { label, source, content, current } = copy;
		if (current === undefined) {
			missing.push(copy);
			console.log(`missing    ${label}`);
		} else if (isSame(current, content)) {
			console.log(`identical  ${label}`);
		} else {
			differs = true;
			console.log(`differs    ${label}  (- yours, + ${source})`);
			for (const line of lineDiff(withLf(current), withLf(content))) {
				console.log(`    ${line}`);
			}
		}
	}
	if (missing.length > 0) {
		const names = [...new Set(missing.map(({ item }) => item))];
		console.log(`\nAdd what's missing: ${commandLine("add", names, options)}`);
	}
	return differs || missing.length > 0 ? EXIT.differs : EXIT.ok;
}

/** Writes one file. When it fails, it says which files the command had already written. */
function write({ destination, content }: Copy, written: Array<string>): void {
	try {
		fs.mkdirSync(dirname(destination), { recursive: true });
		fs.writeFileSync(destination, content);
	} catch (error) {
		const before =
			written.length > 0
				? `These files were written before it:\n${written.join("\n")}`
				: "Nothing was written.";
		fail(`can't write ${destination}: ${(error as Error).message}\n${before}`);
	}
}

/** A command the reader can run next, with the options they passed. */
function commandLine(command: string, names: Array<string>, { path, framework }: Options): string {
	return [
		`npx inkline ${command} ${names.join(" ")}`,
		...(path === undefined ? [] : [`--path "${path}"`]),
		...(framework === undefined ? [] : [`--framework ${framework}`]),
	].join(" ");
}

/** `@styleframe/runtime` in `@styleframe/runtime@^3.2.3`. */
function packageName(dependency: string): string {
	const version = dependency.lastIndexOf("@");
	return version > 0 ? dependency.slice(0, version) : dependency;
}
