import { deepStrictEqual, doesNotMatch } from "node:assert";
import { existsSync, globSync, readFileSync } from "node:fs";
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
	IAccordionItem: "drawn in AccordionAnatomy",
	ICheckboxGroupItem: "drawn in CheckboxGroupAnatomy",
	IToaster: "drawn in ToastAnatomy, named after the Toast page on Open Components",
	IDropdownMenuItem: "drawn in DropdownMenuAnatomy",
	IDropdownMenuCheckboxItem: "drawn in DropdownMenuAnatomy",
	IDropdownMenuRadioGroup: "drawn in DropdownMenuAnatomy",
	IDropdownMenuRadioItem: "drawn in DropdownMenuAnatomy",
	IDropdownMenuGroup: "drawn in DropdownMenuAnatomy, as the radio group's heading",
	IDropdownMenuSeparator: "drawn in DropdownMenuAnatomy",
	IToolbarSeparator: "drawn in ToolbarAnatomy",
	IHamburgerMenu: "no Open Components page yet",
};

/** The anatomy example of the styled component in `file`, which may not exist. */
function anatomyExampleOf(file: string): string {
	const name = basename(file, ".uf.tsx").slice(1);
	return join(dirname(dirname(file)), "examples", `${name}Anatomy.example.uf.tsx`);
}

// Every styled component draws its parts in `examples/<Name>Anatomy.example.uf.tsx`, which Open
// Components embeds as the component's anatomy.
await test("every styled component has an anatomy example", async () => {
	const missing: Array<string> = [];
	for await (const file of glob("src/components/*/styled/I*.uf.tsx")) {
		const component = basename(file, ".uf.tsx");
		if (!(component in NO_ANATOMY) && !existsSync(anatomyExampleOf(file))) {
			missing.push(component);
		}
	}
	deepStrictEqual(
		missing.sort(),
		[],
		"Add an `examples/<Name>Anatomy.example.uf.tsx` for these components, or list why not in NO_ANATOMY",
	);
});

// An entry in NO_ANATOMY stays only while its component exists and has no anatomy example.
await test("NO_ANATOMY lists only styled components without an anatomy example", async () => {
	const stale = Object.keys(NO_ANATOMY).filter((component) => {
		const [file] = globSync(`src/components/*/styled/${component}.uf.tsx`);
		return !file || existsSync(anatomyExampleOf(file));
	});
	deepStrictEqual(stale, [], "Remove these entries from NO_ANATOMY");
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

// The markers that keep a physical side, by their number, and why. Each one points at a part, or
// a drawing inside one, that doesn't mirror in RTL.
const PHYSICAL_MARKERS: Record<string, Record<number, string>> = {
	CheckboxAnatomy: { 3: "the check in the box doesn't mirror, so its tip stays on the right" },
	CheckboxGroupAnatomy: {
		5: "the check in the box doesn't mirror, so its low point stays on the left",
	},
	SpinnerAnatomy: { 3: "the Spinner's indicator starts at the top right in both directions" },
};

/** The utility classes in `source` that name a physical side, like `_left:[50%]`. */
function physicalSides(source: string): Array<string> {
	return (
		source.match(/_(?:[a-z-]+-)?(?:left|right)(?:-[a-z-]+)?:[^\s"]*|_[a-z-]+:(?:left|right)\b/g) ??
		[]
	);
}

/** The opening tag of marker `number`, without the dot and the line it holds. */
function markerTag(number: string): RegExp {
	return new RegExp(`<span[^>]*\\sdata-anatomy="${number}"[^>]*>`);
}

// A component mirrors in RTL, so a marker or a drawn outline set by a physical side ends up on the
// wrong part. This reads the classes only: whether a line ends on its part takes a look in RTL.
await test("an anatomy example places its markers by logical sides", async () => {
	const physical: Array<string> = [];
	for await (const file of glob("src/components/*/examples/*Anatomy.example.uf.tsx")) {
		const exempt = Object.keys(PHYSICAL_MARKERS[basename(file, ".example.uf.tsx")] ?? {});
		const source = exempt.reduce(
			(rest, number) => rest.replace(markerTag(number), ""),
			readFileSync(file, "utf8"),
		);
		const sides = new Set(physicalSides(source));
		if (sides.size > 0) {
			physical.push(`${file}: ${[...sides].join(" ")}`);
		}
	}
	deepStrictEqual(
		physical.sort(),
		[],
		"Use `_inset-inline-start`, `_margin-inline-start` and the like in these examples, or list a marker whose part doesn't mirror in PHYSICAL_MARKERS",
	);
});

// An entry in PHYSICAL_MARKERS stays only while its marker exists and has a physical side.
await test("PHYSICAL_MARKERS lists only markers with a physical side", () => {
	const stale = Object.entries(PHYSICAL_MARKERS).flatMap(([example, markers]) => {
		const [file] = globSync(`src/components/*/examples/${example}.example.uf.tsx`);
		const source = file ? readFileSync(file, "utf8") : "";
		return Object.keys(markers)
			.filter((number) => physicalSides(source.match(markerTag(number))?.[0] ?? "").length === 0)
			.map((number) => `${example} ${number}`);
	});
	deepStrictEqual(stale, [], "Remove these entries from PHYSICAL_MARKERS");
});

// A prop an example sets gets no control in its playground, and a photo covers the avatar's color and
// variant, so with a `src` those controls change nothing and the photo can't be changed either.
await test("the Avatar's playground leaves the photo to its control", () => {
	const source = readFileSync(
		"src/components/avatar/examples/AvatarPlayground.example.uf.tsx",
		"utf8",
	);
	doesNotMatch(source, /\ssrc=/, "Show a photo in AvatarDefault, not in AvatarPlayground");
});
