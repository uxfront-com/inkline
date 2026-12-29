/**
 * Reads what each component family says about itself in `src/components/<family>/family.ts`, for the
 * scripts that write the packages' entries and the registry items. Most families have nothing to say
 * and no such file. A family that comes or goes takes its rows along, so no script names one.
 */
import { globSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { ROOT } from "./recipes.ts";

/** What the scripts have to know about a family and can't read from its components. */
export interface FamilyLists {
	/** The functions the base entry exports beside the components, with their types, by module. */
	functions?: Array<{
		module: string;
		values: Array<string>;
		types: Array<string>;
		/** Whether they work out what a server renders, so Astro's package exports them too. */
		onServer?: boolean;
	}>;
	/** The types of data the base entry exports, from the family's `types.ts`. */
	types?: Array<string>;
	/** The components that only another component of the family renders, so no entry exports them. */
	internal?: Array<string>;
	/**
	 * The parts that go with a styled component, which it doesn't import. People compose a menu from
	 * its items, so `inkline add dropdown-menu` copies them too.
	 */
	parts?: Record<string, Array<string>>;
	/** The styled components whose recipe a component wears without rendering them. */
	recipes?: Record<string, Array<string>>;
}

export interface Family extends FamilyLists {
	/** The family's folder, like `file-upload`. */
	name: string;
}

/** Each family with a `family.ts`, in name order. */
export async function readFamilies(root = join(ROOT, "src/components")): Promise<Array<Family>> {
	return Promise.all(
		globSync("*/family.ts", { cwd: root })
			.sort()
			.map(async (file) => {
				const url = pathToFileURL(join(root, file)).href;
				const { default: lists } = (await import(url)) as { default: FamilyLists };
				return { ...lists, name: basename(dirname(file)) };
			}),
	);
}
