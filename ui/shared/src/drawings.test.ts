import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const DIR = join(import.meta.dirname, "../drawings");
const ROOT =
	'<svg xmlns="http://www.w3.org/2000/svg" class="inkline-drawing" viewBox="0 0 240 120" focusable="false">';
const SHAPES = ["circle", "path", "rect"];

const files = readdirSync(DIR).filter((file) => file.endsWith(".svg"));
const css = readFileSync(join(DIR, "drawings.css"), "utf8").replaceAll(/\/\*[\s\S]*?\*\//g, "");
const styled = new Set(
	[...css.matchAll(/^\t?\.inkline-drawing \.([\w-]+)/gm)].map(([, name]) => name),
);

const parse = (file: string) => {
	const source = readFileSync(join(DIR, file), "utf8");
	const svg = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
	return { source, shapes: [...svg.querySelectorAll("*")] };
};

describe("the component drawings", () => {
	it("are there to check", () => {
		expect(files).toContain("button.svg");
		expect(styled).toContain("accent");
	});

	it.each(files)("%s has the shared root, and shapes that only the stylesheet colors", (file) => {
		const { source, shapes } = parse(file);

		expect(source.startsWith(ROOT)).toBe(true);
		expect(shapes.length).toBeGreaterThan(0);
		for (const shape of shapes) {
			expect(SHAPES).toContain(shape.tagName);
			expect(styled, `class="${shape.getAttribute("class")}"`).toContain(
				shape.getAttribute("class"),
			);
			for (const attribute of ["style", "fill", "stroke", "id"]) {
				expect(shape.hasAttribute(attribute), attribute).toBe(false);
			}
		}
	});

	// Names like `.text` and `.line` are too common to leave loose on a page.
	it("have a stylesheet that styles nothing outside a drawing", () => {
		const selectors = [...css.matchAll(/([^{}]+)\{/g)]
			.map(([, selector]) => selector!.trim())
			.filter((selector) => !selector.startsWith("@"))
			.flatMap((selector) => selector.split(/,\s*/));

		expect(selectors.length).toBeGreaterThan(0);
		expect(selectors.filter((selector) => !/^\.inkline-drawing\b/.test(selector))).toEqual([]);
	});
});
