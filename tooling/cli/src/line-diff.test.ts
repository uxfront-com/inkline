import { describe, expect, it } from "vitest";

import { lineDiff } from "./line-diff.ts";

const LINES = Array.from({ length: 12 }, (_, index) => `line ${index + 1}`);

function replace(changes: Record<number, Array<string>>): string {
	return LINES.flatMap((line, index) => changes[index + 1] ?? [line]).join("\n");
}

describe("lineDiff", () => {
	it("shows nothing for equal files", () => {
		expect(lineDiff(LINES.join("\n"), LINES.join("\n"))).toEqual([]);
		expect(lineDiff("", "")).toEqual([]);
	});

	it("shows a changed line with two lines around it, and the number it starts at", () => {
		expect(lineDiff(LINES.join("\n"), replace({ 6: ["new"] }))).toEqual([
			"@@ line 4 @@",
			"  line 4",
			"  line 5",
			"- line 6",
			"+ new",
			"  line 7",
			"  line 8",
		]);
	});

	it("shows each distant change on its own", () => {
		expect(lineDiff(LINES.join("\n"), replace({ 1: [], 12: ["line 12", "line 13"] }))).toEqual([
			"@@ line 1 @@",
			"- line 1",
			"  line 2",
			"  line 3",
			"@@ line 11 @@",
			"  line 11",
			"  line 12",
			"+ line 13",
		]);
	});

	it("keeps the space at the end of a line, and adds none to an empty one", () => {
		expect(lineDiff("a  \n\nb", "a\n\nc")).toEqual([
			"@@ line 1 @@",
			"- a  ",
			"+ a",
			"",
			"- b",
			"+ c",
		]);
	});

	it("shows every line when a file is empty", () => {
		expect(lineDiff("", "a\nb")).toEqual(["@@ line 1 @@", "-", "+ a", "+ b"]);
	});
});
