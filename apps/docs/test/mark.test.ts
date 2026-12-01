import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { INKLINE_MARK } from "../app/data/mark.ts";

const logo = readFileSync(
	new URL("../../../.github/assets/logo-black.svg", import.meta.url),
	"utf8",
);

/**
 * The homepage hero draws `INKLINE_MARK` in particles, so it has to stay the
 * logo the repository ships: change the logo, and copy its path over.
 */
describe("the homepage mark", () => {
	it("is the logo's path", () => {
		expect(INKLINE_MARK.d).toBe(logo.match(/<path[^>]*\sd="([^"]+)"/)?.[1]);
	});

	it("is the logo's size", () => {
		const [, width, height] = logo.match(/viewBox="0 0 (\d+) (\d+)"/) ?? [];
		expect(INKLINE_MARK.size).toEqual([Number(width), Number(height)]);
	});
});
