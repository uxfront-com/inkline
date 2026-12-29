import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import { listboxRows, listboxSections, moveHighlight } from "../../../src/options/listbox";
import type { ListboxItem } from "../../../src/options/listbox";
import ListboxCase from "./ListboxCase.uf.tsx";

const items: Array<ListboxItem> = [
	{ value: "any", label: "Anywhere" },
	{ separator: true },
	{
		label: "Europe",
		options: [
			{ value: "fr", label: "France" },
			{ value: "de", label: "Germany", disabled: true },
		],
	},
	{ label: "Oceania", options: [{ value: "nz", label: "New Zealand" }] },
	{ value: "moon", label: "The Moon" },
	{ value: "mars", label: "Mars" },
];

/** Rows with only `disabled` set where it's `true`, as many as the pattern's letters: `d` is disabled. */
const rowsOf = (pattern: string) =>
	pattern.split("").map((letter, index) => ({
		option: { value: `${index}`, label: `${index}`, disabled: letter === "d" },
	}));

describeTargets("options/listbox", () => {
	it("renders the harness the same everywhere", async () => {
		const view = await mountScenario(ListboxCase, "default");
		await view.expectParity("default");
		expect(view.container.querySelector('[data-testid="list"]')).not.toBeNull();
	});

	it("gives every option an id from the base and its place among every option", () => {
		expect(listboxRows(items, "country").map((row) => [row.option.value, row.id])).toEqual([
			["any", "country-option-0"],
			["fr", "country-option-1"],
			["de", "country-option-2"],
			["nz", "country-option-3"],
			["moon", "country-option-4"],
			["mars", "country-option-5"],
		]);
	});

	it("splits the list into separators, groups with their heading's id, and runs of loose options", () => {
		const sections = listboxSections(items, "country");
		expect(
			sections.map((section) =>
				section.separator
					? "separator"
					: [
							section.label ?? null,
							section.id ?? null,
							section.rows.map((row) => row.option.value),
						],
			),
		).toEqual([
			[null, null, ["any"]],
			"separator",
			["Europe", "country-group-2", ["fr", "de"]],
			["Oceania", "country-group-3", ["nz"]],
			[null, null, ["moon", "mars"]],
		]);
		expect(listboxRows(items, "country").map((row) => row.group)).toEqual([0, 2, 2, 3, 4, 4]);
	});

	it("builds the same rows every time, so the server and the browser agree", () => {
		expect(listboxRows(items, "x")).toEqual(listboxRows(items, "x"));
	});

	it("moves one row at a time and stops at the ends", () => {
		const rows = rowsOf("eee");
		expect(moveHighlight(rows, 0, 1)).toBe(1);
		expect(moveHighlight(rows, 2, 1)).toBe(2);
		expect(moveHighlight(rows, 1, -1)).toBe(0);
		expect(moveHighlight(rows, 0, -1)).toBe(0);
	});

	it("skips disabled rows, and stays put when only disabled rows are left", () => {
		const rows = rowsOf("eded");
		expect(moveHighlight(rows, 0, 1)).toBe(2);
		expect(moveHighlight(rows, 2, 1)).toBe(2);
		expect(moveHighlight(rows, 2, -1)).toBe(0);
	});

	it("finds the first and last enabled rows from nowhere", () => {
		const rows = rowsOf("deed");
		expect(moveHighlight(rows, undefined, 1)).toBe(1);
		expect(moveHighlight(rows, undefined, -1)).toBe(2);
		expect(moveHighlight(rowsOf("dd"), undefined, 1)).toBeUndefined();
		expect(moveHighlight([], undefined, -1)).toBeUndefined();
	});

	it("moves ten enabled rows for PageDown and PageUp, stopping at the ends", () => {
		const rows = rowsOf("e".repeat(25));
		expect(moveHighlight(rows, 0, 10)).toBe(10);
		expect(moveHighlight(rows, 20, 10)).toBe(24);
		expect(moveHighlight(rows, 5, -10)).toBe(0);
		// Disabled rows don't count as a step.
		expect(moveHighlight(rowsOf("eddeeeeeeeeeee"), 0, 10)).toBe(12);
	});
});
