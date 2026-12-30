import { describe, expect, it } from "vitest";

import { NEXT_HOST_HEADERS } from "../server/lib/headers.ts";

/**
 * The `_headers` block that keeps next.inkline.io out of search. A block for
 * another host, or for none, would take inkline.io out of search at launch.
 */
describe("the next.inkline.io headers", () => {
	it("sets noindex on next.inkline.io, and names no other host or path", () => {
		const [host, ...headers] = NEXT_HOST_HEADERS.split("\n");
		expect(host).toBe("https://next.inkline.io/*");
		expect(headers.map((line) => line.trim())).toEqual(["X-Robots-Tag: noindex"]);
		// An unindented line would start a block of its own.
		expect(headers.every((line) => /^\s/.test(line))).toBe(true);
	});
});
