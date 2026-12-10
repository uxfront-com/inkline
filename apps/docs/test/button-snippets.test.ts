import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LANDING_FRAMEWORKS } from "../app/data/frameworks.ts";
import { closesFence, opensFence, readBlock } from "../server/lib/raw.ts";

/**
 * Holds the snippets on the styled Button page to the code: each example shows
 * its code in all seven frameworks, each snippet gives the Button only props and
 * events it has, and each example's React snippet only props its source uses.
 */
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const lines = read("../content/docs/03.components/01.button/1.styled.md").split("\n");

// The React package's API report.
const api = JSON.parse(read("../../../ui/react/test/api.json")) as {
	components: Record<string, { props: Array<string>; events: Array<string> }>;
};
const { props, events } = api.components.IButton!;

const FRAMEWORKS = LANDING_FRAMEWORKS.map(({ value }) => value);

// What the Button passes on to its element, which the API report doesn't list,
// as the page's "Other attributes" says: native attributes, Angular's inputs that
// carry them, and listeners of DOM events, like `focus`, under any spelling.
const PASSED_ON = new Set(["class", "className", "style", "title", "ufAttributes", "ufListeners"]);
const DOM_EVENTS = ["focus"];

const EXAMPLE = /^:{2,}inkline-example\{([^}]*)\}/;
const SWITCHER = /^:{2,}framework-switcher(?:[\s{]|$)/;
const TAG = /<(IButton|uf-i-button)(?=[\s/>])/g;

interface Example {
	name: string;
	controls: boolean;
	/** Its switcher's slots, by framework, if it has a switcher. */
	slots?: Map<string, Array<string>>;
}

/** Every `::inkline-example` on the page, with the switcher in its default slot. */
const examples: Array<Example> = lines.flatMap((line, index) => {
	const attributes = EXAMPLE.exec(line)?.[1];
	if (attributes === undefined) {
		return [];
	}
	const body = readBlock(lines, index).slots.get("default")!;
	const switcher = body.findIndex((bodyLine) => SWITCHER.test(bodyLine));
	return [
		{
			name: /example="([^"]+)"/.exec(attributes)![1]!,
			controls: /(?:^|\s)controls(?:\s|$)/.test(attributes),
			slots: switcher === -1 ? undefined : readBlock(body, switcher).slots,
		},
	];
});

/** The code inside each code block of `text`, joined. */
function code(text: ReadonlyArray<string>): string {
	const out: Array<string> = [];
	let fence: string | undefined;
	for (const line of text) {
		if (!fence) {
			fence = opensFence(line);
		} else if (closesFence(line, fence)) {
			fence = undefined;
		} else {
			out.push(line);
		}
	}
	return out.join("\n");
}

/** Where the value or expression that starts at `text[start]` ends, with its quotes or braces. */
function skipValue(text: string, start: number): number {
	const open = text[start];
	if (open === '"' || open === "'" || open === "`") {
		return text.indexOf(open, start + 1) + 1 || text.length;
	}
	if (open !== "{") {
		return start + (/^[^\s/>]*/.exec(text.slice(start))![0].length || 1);
	}
	let depth = 0;
	for (let index = start; index < text.length; index++) {
		const char = text[index];
		if (char === '"' || char === "'" || char === "`") {
			index = skipValue(text, index) - 1;
		} else if (char === "{") {
			depth++;
		} else if (char === "}" && --depth === 0) {
			return index + 1;
		}
	}
	return text.length;
}

/** The attribute names, as written, on every `<IButton` and `<uf-i-button` tag in `text`. */
function attributeNames(text: string): Array<string> {
	const names: Array<string> = [];
	for (const match of text.matchAll(TAG)) {
		let index = match.index + match[0].length;
		while (index < text.length) {
			index += /^\s*/.exec(text.slice(index))![0].length;
			if (text[index] === ">" || text.startsWith("/>", index)) {
				break;
			}
			if (text[index] === "{") {
				// Svelte's `{name}` shorthand, or a spread, which names nothing.
				const end = skipValue(text, index);
				const shorthand = /^\{\s*([A-Za-z_$][\w$]*)\s*\}$/.exec(text.slice(index, end));
				if (shorthand) {
					names.push(shorthand[1]!);
				}
				index = end;
				continue;
			}
			const name = /^[^\s=/>]+/.exec(text.slice(index))?.[0];
			if (!name) {
				throw new Error(`Can't read the attributes of ${text.slice(match.index, index + 40)}`);
			}
			names.push(name);
			index += name.length;
			const equals = /^\s*=\s*/.exec(text.slice(index));
			if (equals) {
				index = skipValue(text, index + equals[0].length);
			}
		}
	}
	return names;
}

const capitalize = (name: string) => `${name[0]!.toUpperCase()}${name.slice(1)}`;

/**
 * An attribute as the API report names it: Vue's `:x`, `v-bind:x` and `@x`,
 * Angular's `[x]` and `(x)`, Svelte's `on:x` and `bind:x`, and kebab case all name `x`.
 * Svelte's lower-case `onclick` and Angular's `(ufClick)` name `onClick`, and
 * Qwik's trailing `$`, as in `onClick$`, is dropped.
 */
function normalize(attribute: string): string {
	let name = attribute.replace(/^(?:v-bind:|v-on:|:|@|on:|bind:)/, "").replace(/\$$/, "");
	const output = /^\((.+)\)$/.exec(name)?.[1];
	name = output ?? name.replace(/^\[(.+)\]$/, "$1");
	if (output?.startsWith("uf") && /^uf[A-Z]/.test(output)) {
		name = `on${output.slice(2)}`;
	}
	if (/^on[a-z]+$/.test(name)) {
		name = `on${capitalize(name.slice(2))}`;
	}
	return name.replaceAll(/-([a-z])/g, (_, char: string) => char.toUpperCase());
}

/** Whether the Button takes `name`, a normalized attribute, or passes it on. */
const known = (name: string) =>
	props.includes(name) ||
	events.includes(name) ||
	events.includes(`on${capitalize(name)}`) ||
	PASSED_ON.has(name) ||
	DOM_EVENTS.some((event) => name === event || name === `on${capitalize(event)}`) ||
	/^data[A-Z]/.test(name);

describe("the styled Button page's snippets", () => {
	it("has examples to check", () => {
		expect(examples.filter(({ controls }) => !controls).length).toBeGreaterThan(0);
	});

	// (a)
	it.each(examples.filter(({ controls }) => !controls))(
		"shows $name's code in all seven frameworks",
		({ slots }) => {
			expect([...(slots?.keys() ?? [])].filter((slot) => slot !== "default")).toEqual(FRAMEWORKS);
		},
	);

	// (b)
	it("gives the Button only props and events it has, or attributes it passes on", () => {
		const names = attributeNames(code(lines));
		expect(names.length).toBeGreaterThan(0);
		expect(names.filter((name) => !known(normalize(name)))).toEqual([]);
	});

	// (c)
	it.each(examples.filter(({ slots }) => slots?.has("react")))(
		"gives $name's React snippet only props its source uses",
		({ name, slots }) => {
			const source = read(
				`../../../ui/components/src/components/${name.replace("/", "/examples/")}.example.uf.tsx`,
			);
			// The source passes the icon slots as render functions, `{{ leading: () => … }}`.
			const used = new Set([
				...attributeNames(source),
				...[...source.matchAll(/(\w+):\s*\(\)\s*=>/g)].map((match) => match[1]!),
			]);
			const snippet = attributeNames(code(slots!.get("react")!));
			expect(snippet.filter((prop) => !used.has(prop))).toEqual([]);
		},
	);
});

describe("normalize", () => {
	it.each([
		["label", "label"],
		[":aria-pressed", "ariaPressed"],
		["v-bind:icon-only", "iconOnly"],
		["@click", "click"],
		["[disabled]", "disabled"],
		["(click)", "click"],
		["(ufClick)", "onClick"],
		["on:click", "click"],
		["bind:ref", "ref"],
		["onclick", "onClick"],
		["onClick$", "onClick"],
		["leading$", "leading"],
		["loading-label", "loadingLabel"],
	])("reads %s as %s", (attribute, name) => {
		expect(normalize(attribute)).toBe(name);
	});
});

describe("attributeNames", () => {
	it("reads JSX, Vue, Angular and Svelte attributes, values with tags in them included", () => {
		expect(
			attributeNames(
				'<IButton label="A > B" leading={<Icon />} onClick={() => go({ to: "}" })} iconOnly />\n' +
					'<uf-i-button [disabled]="true" (ufClick)="go()"></uf-i-button>\n' +
					"<IButton {label} {...rest}\n\tdisabled\n>",
			),
		).toEqual([
			"label",
			"leading",
			"onClick",
			"iconOnly",
			"[disabled]",
			"(ufClick)",
			"label",
			"disabled",
		]);
	});

	it("leaves other tags alone", () => {
		expect(attributeNames('<IButtonBase foo="x" /><IButtons bar />')).toEqual([]);
	});
});
