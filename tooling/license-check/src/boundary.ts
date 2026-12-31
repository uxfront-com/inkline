import { execFileSync } from "node:child_process";
import { existsSync, globSync, readFileSync } from "node:fs";
import { basename, dirname, join, posix } from "node:path";

/** The folder of the paid code, which has a license of its own. */
const PRO = "pro";
/** The license field npm asks for when the terms are in a file. */
const LICENSE_FIELD = "SEE LICENSE IN LICENSE";
/** The first line of `pro/LICENSE` until the real license takes its place. */
const PLACEHOLDER = "Inkline Pro License: placeholder";

/** The folders of the free packages. The settings at the repository's root cover both sides. */
const FREE_FOLDERS = /^(?:apps|tooling|tools|ui)\//;
const CODE = /\.(?:[cm]?[jt]sx?|vue|svelte|astro|css|json)$/;

/** How a module, path, dependency or range that could be Pro's starts. */
const START = String.raw`(?:[a-z]+:)?(?:@inkline-pro|\.\.?\/)`;
/**
 * One of those in quotes, a template string's too. It looks for the start of one and never pairs
 * quotes, since an apostrophe earlier on the line would pair up wrongly.
 */
const QUOTED = new RegExp("([\"'`])(" + START + "[^\"'`\\n]*)", "g");
/** One in a stylesheet's `url()`, which needs no quotes and reads the same in capitals. */
const ADDRESS = new RegExp(String.raw`\b(url\(\s*)(` + START + String.raw`[^)\s]*)`, "gi");
/** A module that's loaded, in the forms JavaScript has, with a template string's quotes too. */
const LOADED = /(?:\bfrom|\bimport|\bimport\s*\(|\brequire\s*\()\s*(["'`])([^"'`\n]+)\1/g;
/** What a dependency's range can have before a package's name or a path. */
const PROTOCOL = /^(?:file|link|npm|portal|workspace):/;

/** The files Git tracks or would, from the folder's root. */
function repositoryFiles(root: string): Array<string> {
	return execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
		cwd: root,
		encoding: "utf8",
		maxBuffer: 64 * 1024 * 1024,
	})
		.split("\0")
		.filter((file) => file && existsSync(join(root, file)));
}

/** Whether the value in a file names a Pro package, or a path into `pro/`. */
function isPro(value: string, file: string): boolean {
	const target = value.replace(PROTOCOL, "");
	if (/^@inkline-pro(?:\/|$)/.test(target)) {
		return true;
	}
	return /^\.\.?\//.test(target) && /^pro(?:\/|$)/.test(posix.join(posix.dirname(file), target));
}

/**
 * How a free file is read, or nothing when it may name Pro. The private packages of `tooling/` test
 * Pro, and `inkline` prints the names of its packages without loading one. No manifest may.
 */
function patternsFor(file: string): Array<RegExp> {
	if (basename(file) === "package.json") {
		return [QUOTED];
	}
	if (!FREE_FOLDERS.test(file) || !CODE.test(file)) {
		return [];
	}
	if (file.startsWith("tooling/")) {
		return file.startsWith("tooling/cli/") ? [LOADED] : [];
	}
	return [QUOTED, ADDRESS];
}

/** Each use of Pro in the free code, as `file:line`. */
export function freeProblems(root: string): Array<string> {
	return repositoryFiles(root)
		.filter((file) => !file.startsWith(`${PRO}/`))
		.flatMap((file) => {
			const patterns = patternsFor(file);
			if (!patterns.length) {
				return [];
			}
			const text = readFileSync(join(root, file), "utf8");
			return patterns
				.flatMap((pattern) => [...text.matchAll(pattern)])
				.flatMap(({ 2: value = "", index }) => {
					if (!isPro(value, file)) {
						return [];
					}
					const line = text.slice(0, index).split("\n").length;
					return [`${file}:${line} uses ${value}, and the free code can't depend on ${PRO}/`];
				});
		});
}

/** Each package in `pro/` whose license isn't the folder's, or that npm would publish too early. */
export function licenseProblems(root: string): Array<string> {
	const license = readFileSync(join(root, PRO, "LICENSE"), "utf8");
	return globSync(`${PRO}/*/package.json`, { cwd: root }).flatMap((manifest) => {
		const folder = dirname(manifest);
		const { license: field, private: isPrivate } = JSON.parse(
			readFileSync(join(root, manifest), "utf8"),
		) as { license?: string; private?: boolean };
		const copy = join(root, folder, "LICENSE");
		const problems: Array<string> = [];
		if (!existsSync(copy)) {
			problems.push(`${folder} has no LICENSE. Copy ${PRO}/LICENSE there`);
		} else if (readFileSync(copy, "utf8") !== license) {
			problems.push(`${folder}/LICENSE isn't the same as ${PRO}/LICENSE. Copy it again`);
		}
		if (field !== LICENSE_FIELD) {
			problems.push(`${manifest} needs "license": "${LICENSE_FIELD}"`);
		}
		if (license.startsWith(PLACEHOLDER) && isPrivate !== true) {
			problems.push(`${manifest} needs "private": true until ${PRO}/LICENSE is the real license`);
		}
		return problems;
	});
}
