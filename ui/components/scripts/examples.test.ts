import { deepStrictEqual } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { glob } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { test } from "node:test";

// An example lays itself out with Styleframe's utility classes, like `_gap:xs`, which the scanner in
// `unframework.config.ts` finds, so its spacing and type come from the theme's tokens. An inline
// `style` can read a token the stylesheet never defines, and then silently does nothing.
await test("no example sets an inline style", async () => {
	const styled: Array<string> = [];
	for await (const file of glob("src/components/*/examples/*.example.uf.tsx")) {
		if (/\sstyle=/.test(readFileSync(file, "utf8"))) {
			styled.push(file);
		}
	}
	deepStrictEqual(styled, [], "Use utility classes in these examples, not `style`");
});

// The styled components that ship no anatomy example of their own, and why. Open Components embeds
// each anatomy example on its page, so a component gets one once it has a page there.
const NO_ANATOMY: Record<string, string> = {
	ICheckboxGroupItem: "drawn in CheckboxGroupAnatomy",
	IBadge: "no Open Components page yet",
	IFieldGroup: "no Open Components page yet",
	IHamburgerMenu: "no Open Components page yet",
};

// Every styled component draws its parts in `examples/<Name>Anatomy.example.uf.tsx`, which Open
// Components embeds as the component's anatomy.
await test("every styled component has an anatomy example", async () => {
	const missing: Array<string> = [];
	for await (const file of glob("src/components/*/styled/I*.uf.tsx")) {
		const component = basename(file, ".uf.tsx");
		const example = join(
			dirname(dirname(file)),
			"examples",
			`${component.slice(1)}Anatomy.example.uf.tsx`,
		);
		if (!(component in NO_ANATOMY) && !existsSync(example)) {
			missing.push(component);
		}
	}
	deepStrictEqual(
		missing.sort(),
		[],
		"Add an `examples/<Name>Anatomy.example.uf.tsx` for these components, or list why not in NO_ANATOMY",
	);
});

/** Whether `numbers` are exactly 1, 2, …, n in order, with at least one. */
function countsFromOne(numbers: Array<number>): boolean {
	return numbers.length > 0 && numbers.every((number, index) => number === index + 1);
}

// The doc comment's list names the parts, and Open Components copies it, so its numbers and the
// diagram's markers must be the same 1 to n.
await test("an anatomy example numbers its list and its markers 1 to n", async () => {
	const mismatched: Array<string> = [];
	for await (const file of glob("src/components/*/examples/*Anatomy.example.uf.tsx")) {
		const source = readFileSync(file, "utf8");
		const listed = [...source.matchAll(/^ \* (\d+)\. \*\*[^*]+\*\* — /gm)].map(([, n]) =>
			Number(n),
		);
		const marked = [...source.matchAll(/data-anatomy="(\d+)"/g)]
			.map(([, n]) => Number(n))
			.sort((a, b) => a - b);
		if (!countsFromOne(listed) || !countsFromOne(marked) || listed.length !== marked.length) {
			mismatched.push(`${file}: listed ${listed.join(",")}, marked ${marked.join(",")}`);
		}
	}
	deepStrictEqual(mismatched, [], "Number the parts and their `data-anatomy` markers 1 to n");
});
