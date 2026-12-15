/** The files of a project, without what its package manager installed. */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

/** Each file's content, by its path from the project's folder. */
export type Tree = Map<string, Buffer>;

export function readTree(project: string): Tree {
	const tree: Tree = new Map();
	const visit = (folder: string) => {
		for (const entry of readdirSync(join(project, folder), { withFileTypes: true })) {
			const path = join(folder, entry.name);
			if (entry.isFile()) {
				tree.set(path, readFileSync(join(project, path)));
			} else if (entry.isDirectory() && entry.name !== "node_modules") {
				visit(path);
			}
		}
	};
	visit("");
	return tree;
}

/** Puts a project's files back as they were. */
export function restoreTree(project: string, tree: Tree): void {
	for (const path of readTree(project).keys()) {
		if (!tree.has(path)) {
			rmSync(join(project, path));
		}
	}
	for (const [path, content] of tree) {
		mkdirSync(dirname(join(project, path)), { recursive: true });
		writeFileSync(join(project, path), content);
	}
}

/** The files only one of two trees has, and the ones whose bytes differ. */
export function differences(a: Tree, b: Tree): Array<string> {
	return [...new Set([...a.keys(), ...b.keys()])].filter((path) => {
		const [mine, other] = [a.get(path), b.get(path)];
		return !mine || !other || !mine.equals(other);
	});
}
