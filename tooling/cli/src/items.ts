/**
 * The registry items, read from the `@inkline/<framework>` the project has installed. So a copied
 * file and the base component it imports come from one release, and reading one needs no network.
 * `pro.ts` reads the items this package doesn't have.
 */
import { createRequire } from "node:module";

import { fail } from "./fail.ts";
import type { Project } from "./project.ts";
import { findUp, readJson } from "./project.ts";

export interface ItemFile {
	/** Where the file sits in the tree of components, like `components/button/types.ts`. */
	path: string;
	/** Where it lands in the project by default, like `src/inkline/components/button/types.ts`. */
	target: string;
	content: string;
}

export interface Item {
	name: string;
	/** The packages the component needs, each with its version, like `@styleframe/runtime@^3.2.3`. */
	dependencies: Array<string>;
	files: Array<ItemFile>;
}

/** Items from one source. */
export interface Release {
	/** The source as the messages name it, like `@inkline/vue 0.4.0`. */
	label: string;
	items: Array<Item>;
}

/** The project's installed package. */
export interface Installed {
	/** The package and its version, as the messages name it, like `@inkline/vue 0.4.0`. */
	label: string;
	/** The name of each item it has. */
	names: Array<string>;
}

/** What Node's resolver says when a package or one of its files isn't there. */
const NOT_FOUND = new Set(["MODULE_NOT_FOUND", "ERR_PACKAGE_PATH_NOT_EXPORTED"]);

/** What the project has installed of `library`. */
export function findInstalled(project: Project, library: string): Installed {
	const version = installedVersion(project, library);
	if (version === undefined) {
		fail(
			`${project.manifest} lists ${library}, and it isn't installed. Run your package manager's install first.`,
		);
	}
	const label = `${library} ${version}`;
	const index = resolveInstalled(project, `${library}/registry/index.json`);
	if (!index) {
		fail(`${label} has no components to add. Update ${library} to its latest version.`);
	}
	const { items } = readJson<{ items: Array<{ name: string }> }>(index);
	return { label, names: items.map(({ name }) => name) };
}

/** The version of a package the project has installed, or `undefined` when it has none. */
export function installedVersion(project: Project, name: string): string | undefined {
	const manifest = resolveInstalled(project, `${name}/package.json`);
	return manifest && readJson<{ version: string }>(manifest).version;
}

/** The items with these names, each of which the installed package lists. */
export function readItems(
	project: Project,
	library: string,
	{ label }: Installed,
	names: Array<string>,
): Release {
	return {
		label,
		items: names.map((name) => {
			const file = resolveInstalled(project, `${library}/registry/${name}.json`);
			return file
				? readJson<Item>(file)
				: fail(`${label} lists "${name}" and doesn't have it. Install ${library} again.`);
		}),
	};
}

/** A package's file, found from the project the way its own code finds it. */
function resolveInstalled(project: Project, specifier: string): string | undefined {
	const require = createRequire(project.manifest);
	const resolve = () => {
		try {
			return require.resolve(specifier);
		} catch (error) {
			if (NOT_FOUND.has((error as NodeJS.ErrnoException).code ?? "")) {
				return undefined;
			}
			throw error;
		}
	};
	const found = resolve();
	if (found !== undefined || process.versions.pnp !== undefined) {
		return found;
	}
	// Yarn can install with no `node_modules`. Its `.pnp.cjs` then says where each package is, and
	// teaches Node to find it and to read it from its zip file.
	const pnp = findUp(".pnp.cjs", project.dir);
	if (!pnp) {
		return undefined;
	}
	(require(pnp) as { setup: () => void }).setup();
	return resolve();
}
