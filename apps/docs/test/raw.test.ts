import { describe, expect, it } from "vitest";

import type { DocsFramework } from "../server/lib/raw.ts";
import { rawPage, readBlock } from "../server/lib/raw.ts";

const FRAMEWORKS: Array<DocsFramework> = [
	{ value: "react", label: "React" },
	{ value: "vue", label: "Vue" },
	{ value: "svelte", label: "Svelte" },
];
const page = { title: "Button", description: "Runs an action." };
const copyFor = (value: string) => ({
	framework: FRAMEWORKS.find((framework) => framework.value === value)!,
	frameworks: FRAMEWORKS,
});
/** The page's body, without the title and description rawPage puts above it. */
const body = (markdown: string) => markdown.split("\n").slice(4).join("\n").trim();

const source = `---
title: Button
---

Intro.

::inkline-example{example="button/ButtonDefault"}
::framework-switcher
#react

\`\`\`tsx
<IButton label="React" />
\`\`\`

#vue

\`\`\`vue
<IButton label="Vue" />
\`\`\`

#svelte

\`\`\`svelte
<IButton label="Svelte" />
\`\`\`

::
::

Outro.
`;

describe("rawPage", () => {
	it("keeps the title, the description and the page without its frontmatter", () => {
		expect(rawPage(page, "---\ntitle: Button\n---\n\nText.\n")).toBe(
			"# Button\n\n> Runs an action.\n\nText.\n",
		);
	});

	it("keeps every framework's slot in the neutral copy", () => {
		expect(body(rawPage(page, source))).toBe(source.replace(/^---[\s\S]*?---\n/, "").trim());
	});

	it("keeps only the framework's slot, without the switcher's lines", () => {
		expect(body(rawPage(page, source, copyFor("vue")))).toBe(
			[
				"Intro.",
				"",
				'::inkline-example{example="button/ButtonDefault"}',
				"```vue",
				'<IButton label="Vue" />',
				"```",
				"::",
				"",
				"Outro.",
			].join("\n"),
		);
	});

	it("shows the first framework a switcher covers, with the layer's note, when it misses the reader's", () => {
		const twoSlots = "::framework-switcher\n\n#vue\nVue's.\n\n#react\nReact's.\n::\n";
		expect(body(rawPage(page, twoSlots, copyFor("svelte")))).toBe(
			"Not available for Svelte, showing React.\n\nReact's.",
		);
	});

	it("reads a switcher at any colon depth, and one inside a slot it keeps", () => {
		const nested = [
			":::framework-switcher",
			"#react",
			"React, then:",
			"::::framework-switcher",
			"#react",
			"Inner React.",
			"#vue",
			"Inner Vue.",
			"::::",
			"#vue",
			"Vue.",
			":::",
		].join("\n");
		expect(body(rawPage(page, nested, copyFor("react")))).toBe("React, then:\nInner React.");
	});

	it("keeps a nested block whole, closing colons and slots included", () => {
		const callout = [
			"::framework-switcher",
			"#react",
			"::callout",
			"#title",
			"A note.",
			"::",
			"#vue",
			"Vue.",
			"::",
			"After.",
		].join("\n");
		expect(body(rawPage(page, callout, copyFor("react")))).toBe(
			"::callout\n#title\nA note.\n::\nAfter.",
		);
	});

	it("never reads markup inside a code block", () => {
		const fenced = ["````md", "::framework-switcher", "#react", "```", "::", "````"].join("\n");
		expect(body(rawPage(page, fenced, copyFor("vue")))).toBe(fenced);
		const shell = [
			"::framework-switcher",
			"#react",
			"```sh",
			"#vue",
			"::",
			"```",
			"#vue",
			"Vue.",
			"::",
		];
		expect(body(rawPage(page, shell.join("\n"), copyFor("react")))).toBe("```sh\n#vue\n::\n```");
	});

	it("drops a switcher that covers none of the frameworks, as the HTML page does", () => {
		expect(
			body(
				rawPage(
					page,
					"Before.\n::framework-switcher\n#solid\nSolid.\n::\nAfter.",
					copyFor("react"),
				),
			),
		).toBe("Before.\nAfter.");
	});

	it("reads an unclosed switcher to the end of the page", () => {
		expect(
			body(rawPage(page, "::framework-switcher\n#react\nReact.\n#vue\nVue.", copyFor("vue"))),
		).toBe("Vue.");
	});

	it("points links to docs pages at their raw copy, with the anchor, and leaves other links", () => {
		const links = [
			"[Styled](/docs/components/button/styled)",
			"[Props](/docs/components/button/styled#props)",
			"[Trailing slash](/docs/getting-started/)",
			"[Raw](/raw/docs/components/button.yaml)",
			"[Standard](https://opencomponents.dev/docs/components/button)",
			"[Here](#usage)",
			"[Home](/)",
		].join("\n");
		expect(body(rawPage(page, links))).toBe(
			[
				"[Styled](/raw/docs/components/button/styled.md)",
				"[Props](/raw/docs/components/button/styled.md#props)",
				"[Trailing slash](/raw/docs/getting-started.md)",
				"[Raw](/raw/docs/components/button.yaml)",
				"[Standard](https://opencomponents.dev/docs/components/button)",
				"[Here](#usage)",
				"[Home](/)",
			].join("\n"),
		);
		expect(body(rawPage(page, links, copyFor("svelte")))).toContain(
			"[Props](/raw/docs/svelte/components/button/styled.md#props)",
		);
	});

	it("writes out an ::add-component for the copy's framework, at any colon depth", () => {
		const steps = [
			'::steps{level="3"}',
			"### Add it",
			'::add-component{name="field input"}',
			"::",
			"Then use it.",
			"::",
		].join("\n");
		const written = (framework: string) =>
			[
				'::steps{level="3"}',
				"### Add it",
				"Inkline:",
				"",
				"```bash",
				"npx inkline add field input",
				"```",
				"",
				"shadcn:",
				"",
				"```bash",
				`npx shadcn@4 add ./node_modules/@inkline/${framework}/dist/registry/field.json ./node_modules/@inkline/${framework}/dist/registry/input.json`,
				"```",
				"Then use it.",
				"::",
			].join("\n");
		expect(body(rawPage(page, steps, copyFor("vue")))).toBe(written("vue"));
		expect(body(rawPage(page, steps))).toBe(written("<framework>"));
	});

	it("leaves an ::add-component inside a code block as it is", () => {
		const fenced = ["```md", '::add-component{name="button"}', "::", "```"].join("\n");
		expect(body(rawPage(page, fenced, copyFor("vue")))).toBe(fenced);
	});

	it("reads an empty page", () => {
		expect(rawPage(page, "", copyFor("react"))).toBe("# Button\n\n> Runs an action.\n\n\n");
	});
});

describe("readBlock", () => {
	it("splits a block into its slots, and ends at its own closing colons", () => {
		const lines = [
			"::framework-switcher",
			"Default.",
			"#react",
			"R.",
			"#vue",
			"V.",
			"::",
			"After.",
		];
		const { slots, end } = readBlock(lines, 0);
		expect(Object.fromEntries(slots)).toEqual({
			default: ["Default."],
			react: ["R."],
			vue: ["V."],
		});
		expect(end).toBe(6);
	});
});
