import { SITE_URL } from "../data/site.ts";

// The two commands that copy a styled component into a project, from its name in
// the registry. The docs' `::add-component` tabs and the pages' raw copies both
// read them here, so a change to a command changes this one file.

// shadcn's command reads an item by its URL, from the files `pnpm run registry`
// puts at /r/. The major is the one `pnpm run test:registry` runs.
const SHADCN = "npx shadcn@4 add";

/** One tab: the command's name, and the line that runs it. */
export interface AddCommand {
	label: string;
	code: string;
}

/**
 * The commands that add `names`, space-separated registry names like `field input`,
 * in the order the docs show them. `framework` is the package's, like `vue`.
 */
export function addCommands(names: string, framework: string): Array<AddCommand> {
	const items = names.split(/\s+/).filter(Boolean);
	if (items.length === 0) {
		throw new Error('An ::add-component needs a name, like `name="button"`.');
	}
	const urls = items.map((item) => `${SITE_URL}/r/${framework}/${item}.json`);
	return [
		{ label: "Inkline", code: `npx inkline add ${items.join(" ")}` },
		{ label: "shadcn", code: `${SHADCN} ${urls.join(" ")}` },
	];
}
