import { describeTargets, it, mount } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";

import { tableIn, wait } from "../page";
import DataTableLookCase from "./DataTableLookCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

/** A frame as wide as a desktop's page, and as a phone's. */
const WIDTHS = [1200, 358];

// The test page loads no styles, and these tests measure what the recipe lays out. Spec files share
// a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

describeTargets("data-table/data-table-look", () => {
	const open = async (width: number) => {
		const view = await mount(DataTableLookCase);
		const table = tableIn(view);
		await expect.poll(() => table.all('input[type="search"]')).toHaveLength(1);
		view.container.style.width = `${width}px`;
		await wait();
		const part = (selector: string) => {
			const found = table.all(selector)[0];
			if (!found) {
				throw new Error(`the data table has no ${selector}`);
			}
			return found;
		};
		/** A part's place in the frame, since a press can scroll the page. */
		const box = (selector: string) => {
			const frame = part(".data-table").getBoundingClientRect();
			const { top, left, right, bottom } = part(selector).getBoundingClientRect();
			return {
				top: Math.round(top - frame.top),
				left: Math.round(left - frame.left),
				right: Math.round(right - frame.left),
				bottom: Math.round(bottom - frame.top),
			};
		};
		return { table, part, box };
	};

	for (const width of WIDTHS) {
		it(
			`the bar of bulk actions takes the title's place at ${width}px, and no row moves`,
			interactive,
			async () => {
				const { table, part, box } = await open(width);
				const rows = box('[data-slot="row"]');
				const title = box('[data-slot="title"]');
				const search = box('[data-slot="search"]');
				await table.check(1);
				await expect.poll(table.bulk).toContain("1 selected");
				await wait();
				expect(box('[data-slot="row"]')).toEqual(rows);
				// The bar starts where the title did, and leaves the search where it was, in sight.
				const bar = box('[data-slot="bulk"]');
				expect({ top: bar.top, left: bar.left }).toEqual({ top: title.top, left: title.left });
				expect(box('[data-slot="search"]')).toEqual(search);
				expect(bar.right <= search.left || bar.bottom <= search.top).toBe(true);
				expect(getComputedStyle(part('[data-slot="title"]')).visibility).toBe("hidden");
			},
		);

		it(`the toolbar is as tall at ${width}px before its search comes in`, interactive, async () => {
			const { part, box } = await open(width);
			const rows = box('[data-slot="row"]');
			// As on a server's page, and on Astro, where no script runs to add it.
			part('[data-slot="search"]').remove();
			await wait();
			expect(box('[data-slot="row"]')).toEqual(rows);
		});
	}

	it("keeps the pages on one line in a frame as wide as a phone", interactive, async () => {
		const { table, part } = await open(358);
		await table.press("Page 2");
		await wait();
		// Each control's middle, since Previous and Next aren't as tall as a page.
		const middles = table.all('[data-slot="footer"] [data-slot="item"]').map((item) => {
			const { top, bottom } = item.getBoundingClientRect();
			return Math.round((top + bottom) / 2);
		});
		expect(middles.length).toBeGreaterThan(4);
		expect(new Set(middles).size).toBe(1);
		// Previous and Next keep their names with their words out of sight.
		expect(part('[data-kind="next"]').textContent).toContain("Next");
		const nav = part('[data-slot="footer"] nav').getBoundingClientRect();
		const frame = part(".data-table").getBoundingClientRect();
		expect(nav.left >= frame.left && nav.right <= frame.right).toBe(true);
	});
});
