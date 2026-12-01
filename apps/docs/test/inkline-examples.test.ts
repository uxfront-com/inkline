import { existsSync, readFileSync, readdirSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { inklineExampleId } from "../app/lib/inkline-embed.ts";

const contentDir = new URL("../content/docs/", import.meta.url);
// The folder the preview's example ids start from: `src/components/…`.
const componentsDir = new URL("../../../ui/components/", import.meta.url);

// `::inkline-example{example="button/ButtonVariants" title="Button variants"}`,
// with two or more colons, as remark-mdc takes when it's nested.
const EMBED = /^\s*:{2,}inkline-example(?:\{([^}]*)\})?/gm;
const ATTRIBUTE = /([\w:-]+)="([^"]*)"/g;

const embeds = readdirSync(contentDir, { recursive: true, encoding: "utf8" })
	.filter((file) => file.endsWith(".md"))
	.flatMap((file) =>
		[...readFileSync(new URL(file, contentDir), "utf8").matchAll(EMBED)].map((match) => ({
			file,
			attributes: Object.fromEntries<string | undefined>(
				[...(match[1] ?? "").matchAll(ATTRIBUTE)].map(([, name, value]) => [name!, value]),
			),
		})),
	);

/** Every `::inkline-example` in the docs, which the build can't check: a wrong id only shows as an error inside the frame. */
describe("the docs' Inkline examples", () => {
	it("finds the embeds", () => {
		expect(embeds.length).toBeGreaterThan(0);
	});

	it.each(embeds)("$file embeds $attributes.example, which exists", ({ file, attributes }) => {
		const { example } = attributes;
		expect(example, `${file} has an ::inkline-example with no example`).toBeTruthy();
		const source = `${inklineExampleId(example!)}.example.uf.tsx`;
		expect(
			existsSync(new URL(source, componentsDir)),
			`${file} embeds "${example}", but ui/components/${source} doesn't exist`,
		).toBe(true);
	});

	it.each(embeds)("$file gives $attributes.example a title", ({ file, attributes }) => {
		expect(
			attributes.title?.trim(),
			`${file} embeds "${attributes.example}" with no title, which names the frame`,
		).toBeTruthy();
	});
});
