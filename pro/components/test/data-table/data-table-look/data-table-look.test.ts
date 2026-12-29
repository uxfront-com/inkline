import { describeTargets, it, mount } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";

import { tableIn, wait } from "../page";
import DataTableLookCase from "./DataTableLookCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

/**
 * A frame as wide as a desktop's page, one where the bar of bulk actions and the search have less
 * room than both ask for, and one as wide as a phone's page. The page keeps 8px on each side of the
 * frame.
 */
const WIDTHS = [1200, 600, 358];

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
	const open = async (width: number, props: { count?: number; loading?: boolean } = {}) => {
		const view = await mount(DataTableLookCase, { props });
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
				// With no row selected, the bar is out of sight and the title in it.
				expect(getComputedStyle(part('[data-slot="bulk"]')).display).toBe("none");
				expect(getComputedStyle(part('[data-slot="title"]')).visibility).toBe("visible");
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
				// Each action keeps its words whole and its own place, and the bar scrolls to the rest.
				const actions = table.all('[data-slot="bulk"] button');
				expect(actions).toHaveLength(3);
				for (const [index, action] of actions.entries()) {
					expect(action.scrollWidth).toBeLessThanOrEqual(action.clientWidth);
					const before = actions[index - 1]?.getBoundingClientRect();
					expect(before === undefined || before.right <= action.getBoundingClientRect().left).toBe(
						true,
					);
				}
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

	it("shows the table's name once, and the count only with rows", interactive, async () => {
		const { part, table } = await open(1200);
		// The caption names the table for a screen reader, and takes no room in sight.
		const caption = part("caption span").getBoundingClientRect();
		expect(part("caption").textContent.trim()).toBe("Orders");
		expect(Math.max(caption.width, caption.height)).toBeLessThanOrEqual(1);
		expect(table.all('[data-slot="count"]').map((count) => count.textContent.trim())).toEqual([
			"50",
		]);
		const none = await open(1200, { count: 0 });
		expect(none.part('[data-slot="title"]').textContent.trim()).toBe("Orders");
		expect(none.table.all('[data-slot="count"]')).toHaveLength(0);
	});

	it(
		"keeps the ring and the line still for people who ask for less motion",
		interactive,
		async () => {
			// The test browser prefers reduced motion.
			expect(matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true);
			const first = await open(1200, { count: 0, loading: true });
			const ring = getComputedStyle(
				first.part('[data-slot="message"][data-state="loading"] [data-slot="content"]'),
				"::before",
			);
			expect(ring.width).toBe("24px");
			expect(ring.animationName).toBe("none");
			const more = await open(1200, { loading: true });
			const line = getComputedStyle(more.part(".table[data-loading]"), "::before");
			expect(line.height).toBe("2px");
			expect(line.animationName).toBe("none");
			expect(line.backgroundSize).toBe("100% 100%");
		},
	);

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
