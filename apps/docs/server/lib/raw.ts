/**
 * What `/raw/<path>.md` serves for a docs page, from its source file. The
 * middleware in server/middleware/raw-markdown.ts serves it on the site.
 */

import { addCommands } from "../../app/lib/add-component.ts";

/** A framework the docs cover, as `docsTheme.frameworks` in app/app.config.ts lists it. */
export interface DocsFramework {
	value: string;
	label: string;
}

/** The framework a copy is for, and the frameworks the docs cover, in order. */
export interface FrameworkCopy {
	framework: DocsFramework;
	frameworks: ReadonlyArray<DocsFramework>;
}

/** A block component, like `::framework-switcher`, and where it ends. */
export interface Block {
	/** Each slot's lines, by name. `default` holds the lines before the first `#<name>`. */
	slots: Map<string, Array<string>>;
	/** The index of its closing colons, or the last line when it's never closed. */
	end: number;
}

const SWITCHER = /^:{2,}framework-switcher(?:[\s{]|$)/;
const ADD_COMPONENT = /^:{2,}add-component\{name="([^"]*)"\}\s*$/;
const BLOCK_OPEN = /^:{2,}[A-Za-z]/;
const BLOCK_CLOSE = /^:{2,}\s*$/;
const SLOT = /^#([A-Za-z][\w-]*)\s*$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;
// A link to a docs page, with its path and its anchor: `](/docs/<path>#<anchor>)`.
const DOCS_LINK = /\]\(\/docs\/([^)#\s]+?)\/?(#[^)\s]*)?\)/g;

/** The fence a line opens, like ```` ``` ````, if it opens one. */
export const opensFence = (line: string) => FENCE.exec(line)?.[1];

/** Whether a line closes a code block that `fence` opened. */
export const closesFence = (line: string, fence: string) => {
	const close = FENCE.exec(line)?.[1];
	return (
		close !== undefined &&
		close[0] === fence[0] &&
		close.length >= fence.length &&
		line.trim() === close
	);
};

/**
 * Reads the block component that opens at `lines[start]`, like `::framework-switcher`,
 * into its slots. A nested block, opened with any number of colons, closes at
 * the next closing colons first, the way remark-mdc reads
 * `::inkline-example` over `::framework-switcher`. Lines in code blocks are
 * never read as markup.
 */
export function readBlock(lines: ReadonlyArray<string>, start: number): Block {
	let current: Array<string> = [];
	const slots = new Map([["default", current]]);
	let depth = 0;
	let fence: string | undefined;
	for (const [index, line] of lines.entries()) {
		if (index <= start) {
			continue;
		}
		if (fence) {
			if (closesFence(line, fence)) {
				fence = undefined;
			}
			current.push(line);
			continue;
		}
		fence = opensFence(line);
		const slot = fence || depth > 0 ? undefined : SLOT.exec(line)?.[1];
		if (slot) {
			current = [];
			slots.set(slot, current);
			continue;
		}
		if (!fence && BLOCK_CLOSE.test(line)) {
			if (depth === 0) {
				return { slots, end: index };
			}
			depth--;
		} else if (!fence && BLOCK_OPEN.test(line)) {
			depth++;
		}
		current.push(line);
	}
	return { slots, end: lines.length - 1 };
}

/** Lines without the blank ones they start and end with. */
const trimBlank = (lines: ReadonlyArray<string>) =>
	lines.slice(
		lines.findIndex((line) => line.trim()),
		lines.findLastIndex((line) => line.trim()) + 1,
	);

/**
 * Keeps one framework's slot of each `::framework-switcher`, at any colon depth,
 * without the switcher's own lines. A switcher without that framework's slot
 * shows the first framework it covers, in `docsTheme.frameworks` order, under
 * the line the layer's FrameworkSwitcher.vue writes on the HTML page.
 */
function keepFramework(lines: ReadonlyArray<string>, copy: FrameworkCopy): Array<string> {
	const out: Array<string> = [];
	let fence: string | undefined;
	let skipTo = -1;
	for (const [index, line] of lines.entries()) {
		if (index <= skipTo) {
			continue;
		}
		if (fence) {
			if (closesFence(line, fence)) {
				fence = undefined;
			}
			out.push(line);
			continue;
		}
		fence = opensFence(line);
		if (!fence && SWITCHER.test(line)) {
			const { slots, end } = readBlock(lines, index);
			skipTo = end;
			const shown = [copy.framework, ...copy.frameworks].find(({ value }) => slots.has(value));
			const slot = shown && slots.get(shown.value);
			if (!shown || !slot) {
				continue;
			}
			if (shown.value !== copy.framework.value) {
				out.push(`Not available for ${copy.framework.label}, showing ${shown.label}.`, "");
			}
			out.push(...keepFramework(trimBlank(slot), copy));
			continue;
		}
		out.push(line);
	}
	return out;
}

/**
 * Writes each `::add-component` out as its two commands, each under its tab's
 * name, as AddComponent.vue shows them. `framework` goes in shadcn's path.
 */
function writeCommands(lines: ReadonlyArray<string>, framework: string): Array<string> {
	const out: Array<string> = [];
	let fence: string | undefined;
	let skipTo = -1;
	for (const [index, line] of lines.entries()) {
		if (index <= skipTo) {
			continue;
		}
		if (fence) {
			if (closesFence(line, fence)) {
				fence = undefined;
			}
			out.push(line);
			continue;
		}
		fence = opensFence(line);
		const names = fence ? undefined : ADD_COMPONENT.exec(line)?.[1];
		if (names === undefined) {
			out.push(line);
			continue;
		}
		skipTo = readBlock(lines, index).end;
		const blocks = addCommands(names, framework).map(
			({ label, code }) => `${label}:\n\n\`\`\`bash\n${code}\n\`\`\``,
		);
		out.push(...blocks.join("\n\n").split("\n"));
	}
	return out;
}

/**
 * `/raw/<path>.md`: the title and description, then the page without its
 * frontmatter. Each link to a docs page points at that page's raw copy, with its
 * anchor. For a framework's copy, that's the framework's raw copy, and the page
 * keeps only that framework's slot of each switcher. Each `::add-component` is
 * written out as its commands, for the copy's framework, or for `<framework>`.
 */
export function rawPage(
	page: { title: string; description: string },
	source: string,
	copy?: FrameworkCopy,
): string {
	const prefix = copy ? `/raw/docs/${copy.framework.value}/` : "/raw/docs/";
	let lines = source
		.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
		.trim()
		.split(/\r?\n/);
	if (copy) {
		lines = keepFramework(lines, copy);
	}
	const body = writeCommands(lines, copy?.framework.value ?? "<framework>")
		.join("\n")
		.replaceAll(DOCS_LINK, (_, path: string, anchor = "") => `](${prefix}${path}.md${anchor})`);
	return `# ${page.title}\n\n> ${page.description}\n\n${body}\n`;
}
