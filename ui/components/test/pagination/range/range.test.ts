import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import { stillAsked } from "../../../src/components/pagination/press";
import { fillPage, paginationRow } from "../../../src/components/pagination/range";
import RangeCase from "./RangeCase.uf.tsx";

/** The row as people see it, like `1 … 4 5 6 … 10`. */
const shown = (page: number, pages?: number, siblings = 1) =>
	paginationRow(page, pages, false, siblings)
		.entries.map((entry) => (entry.kind === "gap" ? "…" : entry.page))
		.join(" ");

/** Every page of every total up to 14, with every number of siblings up to 3. */
const every = [0, 1, 2, 3].flatMap((siblings) =>
	Array.from({ length: 14 }, (_, total) => total + 1).flatMap((pages) =>
		Array.from({ length: pages }, (_, index) => ({ page: index + 1, pages, siblings })),
	),
);

describeTargets("pagination/range", () => {
	it("renders the harness the same everywhere", async () => {
		const view = await mountScenario(RangeCase, "default");
		await view.expectParity("default");
		expect(view.container.querySelector('[data-testid="row"]')).not.toBeNull();
	});

	it("pagination/first-and-last: shows both ends, whatever the page", () => {
		expect([1, 4, 5, 6, 7, 10].map((page) => shown(page, 10))).toEqual([
			"1 2 3 4 5 … 10",
			"1 2 3 4 5 … 10",
			"1 … 4 5 6 … 10",
			"1 … 5 6 7 … 10",
			"1 … 6 7 8 9 10",
			"1 … 6 7 8 9 10",
		]);
		for (const { page, pages, siblings } of every) {
			const numbers = shown(page, pages, siblings).split(" ").map(Number);
			expect(numbers[0]).toBe(1);
			expect(numbers.at(-1)).toBe(pages);
			expect(numbers).toContain(page);
		}
	});

	it("pagination/steady-row: shows 2 × siblings + 5 entries, or every page when there are fewer", () => {
		for (const { page, pages, siblings } of every) {
			expect(
				shown(page, pages, siblings).split(" "),
				`page ${page} of ${pages}, ${siblings} siblings`,
			).toHaveLength(Math.min(pages, siblings * 2 + 5));
		}
	});

	it("pagination/honest-ellipsis: an ellipsis stands for two pages or more", () => {
		for (const { page, pages, siblings } of every) {
			const entries = shown(page, pages, siblings).split(" ");
			entries.forEach((entry, index) => {
				if (entry === "…") {
					const hidden = Number(entries[index + 1]) - Number(entries[index - 1]) - 1;
					expect(hidden, `page ${page} of ${pages}, ${siblings} siblings`).toBeGreaterThanOrEqual(
						2,
					);
				}
			});
		}
	});

	it("pagination/unknown-total: shows the pages up to the current one, and no last page", () => {
		expect([1, 4, 5, 6, 40].map((page) => shown(page))).toEqual([
			"1",
			"1 2 3 4",
			"1 … 4 5",
			"1 … 5 6",
			"1 … 39 40",
		]);
		expect(paginationRow(3, undefined, true, 1)).toMatchObject({ pages: undefined, atEnd: false });
		expect(paginationRow(3, undefined, false, 1).atEnd).toBe(true);
		// With a total, `hasNext` isn't read.
		expect(paginationRow(3, 3, true, 1).atEnd).toBe(true);
	});

	it("pagination/safe-page: turns any number into a page there is", () => {
		const { NaN: none, POSITIVE_INFINITY: endless } = Number;
		for (const [page, pages, expected] of [
			[0, 10, [1, 10]],
			[-3, 10, [1, 10]],
			[11, 10, [10, 10]],
			[2.9, 3.9, [2, 3]],
			[4, 0, [1, 1]],
			[4, -1, [1, 1]],
			[none, 10, [1, 10]],
			[endless, 10, [1, 10]],
			[4, none, [1, 1]],
			[4, endless, [1, 1]],
			[endless, undefined, [1, undefined]],
		] as const) {
			const row = paginationRow(page, pages, false, 1);
			expect([row.page, row.pages], `${page} of ${pages}`).toEqual(expected);
		}
		for (const [siblings, whole] of [
			[-2, 0],
			[1.9, 1],
			[none, 0],
			[endless, 0],
		] as const) {
			expect(shown(8, 20, siblings)).toBe(shown(8, 20, whole));
		}
	});

	it("gives a page one key wherever it shows, and each gap its own", () => {
		const keys = (page: number) => paginationRow(page, 10, false, 1).entries.map(({ key }) => key);
		expect(keys(5)).toEqual([
			"page-1",
			"gap-start",
			"page-4",
			"page-5",
			"page-6",
			"gap-end",
			"page-10",
		]);
		expect(keys(6)).toContain("page-5");
	});

	it("pagination/translatable: fills in every {page} and {pages}", () => {
		expect(fillPage("{page}/{pages}, {page}", 3, 10)).toBe("3/10, 3");
		// Nobody knows how many there are.
		expect(fillPage("{page} of {pages}", 3)).toBe("3 of ");
	});

	it("pagination/announces-page: keeps the presses that come after the one that's answered", () => {
		expect(stillAsked([2, 5], 2)).toEqual([5]);
		expect(stillAsked([2, 5], 5)).toEqual([]);
		expect(stillAsked([2, 5], 1)).toEqual([]);
	});
});
