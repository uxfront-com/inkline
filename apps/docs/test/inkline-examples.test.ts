import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { inklineExampleId, isProExample } from "../app/lib/inkline-embed.ts";

const contentDir = new URL("../content/docs/", import.meta.url);
const root = fileURLToPath(new URL("../../../", import.meta.url));

/** An example's source, from the root. Its preview's ids start from the package's folder. */
const sourceOf = (example: string) =>
	`${isProExample(example) ? "pro" : "ui"}/components/${inklineExampleId(example)}.example.uf.tsx`;

// `::inkline-example{example="button/ButtonVariants" title="Button variants"}`,
// with two or more colons, as remark-mdc takes when it's nested.
const EMBED = /^\s*:{2,}inkline-example(?:\{([^}]*)\})?/gm;
const ATTRIBUTE = /([\w:-]+)="([^"]*)"/g;
// An attribute with no value, once the values are out of the way.
const INTERACTIVE = /(?:^|\s)interactive(?:\s|$)/;

const embeds = readdirSync(contentDir, { recursive: true, encoding: "utf8" })
	.filter((file) => file.endsWith(".md"))
	.flatMap((file) =>
		[...readFileSync(new URL(file, contentDir), "utf8").matchAll(EMBED)].map((match) => ({
			file,
			attributes: Object.fromEntries<string | undefined>(
				[...(match[1] ?? "").matchAll(ATTRIBUTE)].map(([, name, value]) => [name!, value]),
			),
			interactive: INTERACTIVE.test((match[1] ?? "").replaceAll(ATTRIBUTE, "")),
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
		const source = sourceOf(example!);
		expect(
			existsSync(`${root}${source}`),
			`${file} embeds "${example}", but ${source} doesn't exist`,
		).toBe(true);
	});

	// Astro runs no script for a component, so its page would show a Pro one nobody can press.
	it.each(
		embeds.filter(
			({ attributes: { example } }) =>
				example &&
				isProExample(example) &&
				existsSync(`${root}${sourceOf(example)}`) &&
				readFileSync(`${root}${sourceOf(example)}`, "utf8").includes("@requires interactivity"),
		),
	)("$file marks $attributes.example interactive", ({ file, attributes, interactive }) => {
		expect(
			interactive,
			`${file} embeds "${attributes.example}", which requires interactivity, without \`interactive\``,
		).toBe(true);
	});

	it.each(embeds)("$file gives $attributes.example a title", ({ file, attributes }) => {
		expect(
			attributes.title?.trim(),
			`${file} embeds "${attributes.example}" with no title, which names the frame`,
		).toBeTruthy();
	});
});
