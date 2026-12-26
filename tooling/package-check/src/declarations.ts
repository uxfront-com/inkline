/**
 * Real types for every component's props. A component takes its element's or its base's props as
 * `Omit<PropsOf<…>, …>`. When the build can't resolve what `PropsOf` names, it prints no error and
 * writes `Omit<any, …>`, and an app that passes the component a prop can fail its type check.
 *
 * It's checked on the declaration files, since only a part of the component's type is `any`, which
 * the check that a whole component isn't `any` can't see.
 */
import { posix } from "node:path";

/** `Omit<any`, however the file breaks its lines. */
const LOST_PROPS = /\bOmit<\s*any\b/g;
/** A top-level declaration, and its name. */
const DECLARATION =
	/^(?:export\s+)?(?:declare\s+)?(?:const|let|var|function|(?:abstract\s+)?class|interface|type)\s+([\w$]+)/gm;
/** A file's import list with the file it names, or its export list. */
const IMPORTS = /^import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["']([^"']+)["']/gm;
const EXPORTS = /^export\s+\{([^}]*)\}/gm;

/**
 * The declarations that hold `Omit<any`, by the names people import them under, or by their local
 * name when no entry exports them. `files` holds each declaration file's source by its path in the
 * package, and `entries` the paths people import from.
 */
export function lostPropsProblems(
	files: Map<string, string>,
	entries: Array<string>,
): Array<string> {
	const names = publicNames(files, entries);
	const problems = new Set<string>();
	for (const [file, source] of files) {
		for (const { index } of source.matchAll(LOST_PROPS)) {
			const declared = [...source.slice(0, index).matchAll(DECLARATION)].at(-1)?.[1];
			const local = declared ?? "a declaration";
			const name = names.get(key(file, local))?.join(", ") ?? local;
			problems.add(`${file}: ${name}'s type holds Omit<any, so its props have no real type`);
		}
	}
	return [...problems];
}

/** The names the entries export, by the file and the local name of the declaration behind each. */
function publicNames(
	files: Map<string, string>,
	entries: Array<string>,
): Map<string, Array<string>> {
	const names = new Map<string, Array<string>>();
	for (const entry of entries) {
		for (const [local, name] of listed(files.get(entry) ?? "", EXPORTS)) {
			const declaration = declarationOf(files, entry, local);
			names.set(declaration, [...(names.get(declaration) ?? []), name]);
		}
	}
	return names;
}

/** The key of the declaration a file's local name stands for, through the shared chunks it imports. */
function declarationOf(files: Map<string, string>, file: string, local: string): string {
	for (const [imported, name, specifier = ""] of listed(files.get(file) ?? "", IMPORTS)) {
		if (name === local && specifier.startsWith(".")) {
			const chunk = posix.join(posix.dirname(file), specifier.replace(/\.(m?)js$/, ".d.$1ts"));
			const exported = listed(files.get(chunk) ?? "", EXPORTS).find(([, as]) => as === imported);
			if (exported) {
				return declarationOf(files, chunk, exported[0]);
			}
		}
	}
	return key(file, local);
}

/** Each `name as alias` in a file's lists, and the file an import list names. */
function listed(source: string, list: RegExp): Array<[name: string, alias: string, from?: string]> {
	return [...source.matchAll(list)].flatMap(([, items = "", from]) =>
		items
			.split(",")
			.map((item) => item.trim().replace(/^type\s+/, ""))
			.filter((item) => item !== "")
			.map((item): [string, string, string?] => {
				const [name = item, alias = name] = item.split(/\s+as\s+/);
				return [name, alias, from];
			}),
	);
}

function key(file: string, name: string): string {
	return `${file} ${name}`;
}
