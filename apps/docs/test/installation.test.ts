import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { APPS } from "../../../tooling/registry-check/src/apps.ts";
import { LANDING_FRAMEWORKS } from "../app/data/frameworks.ts";
import { rawPage } from "../server/lib/raw.ts";

/**
 * Holds the Installation page to the setup `pnpm run test:registry` runs: each
 * framework's copy shows the config, the plugin, the types and the stylesheet that
 * its starter app builds with. Spacing and trailing commas are the page's own.
 */
const source = readFileSync(
	new URL("../content/docs/01.getting-started/01.installation.md", import.meta.url),
	"utf8",
);

const squeeze = (text: string) => text.replaceAll(/\s+/g, "").replace(/,$/, "");

/** The lines an app's edits add to its starter's files, as `<file>: <line>`. */
const addedLines = (framework: string) =>
	Object.entries(APPS[framework]!.edits ?? {}).flatMap(([file, edits]) =>
		edits.flatMap(([from, to]) =>
			to
				.split("\n")
				.filter((line) => !from.includes(line.trim()))
				.map((line) => [file, line.trim()] as const),
		),
	);

describe.each(LANDING_FRAMEWORKS)("the Installation page for $label", ({ value, label }) => {
	const page = squeeze(
		rawPage({ title: "Installation", description: "" }, source, {
			framework: { value, label },
			frameworks: LANDING_FRAMEWORKS,
		}),
	);
	const { files } = APPS[value]!;

	it("uses the same presets in styleframe.config.ts, in the same order", () => {
		const presets = (config: string) =>
			[...config.matchAll(/^(use\w+Preset)\(s/gm)].map(([, preset]) => preset!);
		const config = /```ts \[styleframe\.config\.ts\]\n([\s\S]*?)```/.exec(source)![1]!;
		expect(presets(config).length).toBeGreaterThan(0);
		expect(presets(config)).toEqual(presets(files["styleframe.config.ts"]!));
	});

	it("makes the same edits to the starter's files", () => {
		const lines = addedLines(value);
		// Astro's only edit is its types: its config and its page are files of their own.
		expect(lines.length).toBeGreaterThan(0);
		for (const [file, line] of lines) {
			expect(page, `${file}: ${line}`).toContain(squeeze(line));
		}
	});

	it("sets up the same plugin, or Angular's command", () => {
		const setup = [...Object.values(files), ...addedLines(value).map(([, line]) => line)].join(
			"\n",
		);
		const plugin = /styleframe\(\{ scanner: .*?\}\)/.exec(setup)?.[0];
		if (value === "angular") {
			expect(plugin).toBeUndefined();
			expect(APPS.angular!.build).toContainEqual(["styleframe", "build"]);
			expect(page).toContain(squeeze('"build": "styleframe build && ng build"'));
			return;
		}
		expect(page).toContain(squeeze(plugin!));
		expect(page).toContain(squeeze(/import styleframe from "[^"]+";/.exec(setup)![0]));
		expect(page).toContain(squeeze('import "virtual:styleframe.css";'));
	});

	it("imports the Button from the same file", () => {
		const imported = Object.values(files)
			.map((file) => /import IButton from "[^"]+";/.exec(file)?.[0])
			.find(Boolean);
		expect(page).toContain(squeeze(imported!));
	});
});
