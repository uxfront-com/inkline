import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { expectSaid, listen, tableIn, wait } from "../page";
import DataTableCase from "./DataTableCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

describeTargets("data-table/data-table", () => {
	it("shows the first page on Astro, with no control that couldn't work there", async () => {
		const view = await mount(DataTableCase, { props: { selectable: true } });
		const table = tableIn(view);
		expect(table.names()).toHaveLength(10);
		expect(table.names()[0]).toBe("Ada 1");
		if (view.target !== "astro") {
			return;
		}
		expect(table.all('input, nav, [data-slot="sort"], [data-slot="bulk"]')).toEqual([]);
		await expect(view.container).toHaveNoAxeViolations();
	});

	for (const base of [false, true]) {
		const look = base ? "base" : "styled";
		const open = async () => {
			const view = await mount(DataTableCase, { props: { base, selectable: true } });
			await expect.poll(() => tableIn(view).search()).toBeTruthy();
			return { view, table: tableIn(view) };
		};

		it(`renders the same on every target, ${look}`, interactive, async () => {
			const { view, table } = await open();
			// Wide enough on every machine that no table scrolls.
			view.container.style.width = "1200px";
			await wait();
			await view.expectParity(look);
			await expect(view.container).toHaveNoAxeViolations();
			await table.check(1);
			await expect.poll(table.bulk).toContain("1 selected");
			// The expected files have the focus in the search field.
			table.search().focus();
			await view.expectParity(`${look}-bulk`);
			await expect(view.container).toHaveNoAxeViolations();
		});

		it(
			`search: leaves the rows with the text, from the first page, and keeps focus, ${look}`,
			interactive,
			async () => {
				const { table } = await open();
				await table.press("Page 5");
				await expect.poll(() => table.names()[0]).toBe("Ada 41");
				await table.type("zoe");
				await expect.poll(table.names).toEqual(["Zoë 7", "Zoë 27", "Zoë 31", "Zoë 47"]);
				expect(document.activeElement).toBe(table.search());
				expect(table.search().value).toBe("zoe");
				// A column's text the search leaves out.
				await table.type("private");
				await expect.poll(table.names).toEqual([]);
				await table.type("");
				await expect.poll(() => table.names()[0]).toBe("Ada 1");
				expect(document.activeElement).toBe(table.search());
			},
		);

		it(
			`says how many rows a search leaves, on all pages, once each, ${look}`,
			interactive,
			async () => {
				const { table } = await open();
				await userEvent.click(table.search());
				await wait();
				const { said, stop } = listen();
				await userEvent.fill(table.search(), "zoe 7");
				await expectSaid(said, ["1 rows"]);
				await userEvent.fill(table.search(), "ada");
				await expectSaid(said, ["1 rows", "46 rows"]);
				await userEvent.fill(table.search(), "nobody");
				await expectSaid(said, ["1 rows", "46 rows", "Nothing matches your search"]);
				await userEvent.fill(table.search(), "");
				await expectSaid(said, ["1 rows", "46 rows", "Nothing matches your search", "50 rows"]);
				// The same search to the eye says nothing.
				await userEvent.fill(table.search(), "  ");
				await expectSaid(said, ["1 rows", "46 rows", "Nothing matches your search", "50 rows"]);
				stop();
			},
		);

		it(
			`no match: says so, and Clear search brings the rows back with focus in the search, ${look}`,
			interactive,
			async () => {
				const { view, table } = await open();
				await table.type("nobody");
				await expect
					.poll(() => view.container.querySelector('[data-slot="no-match"]')?.textContent)
					.toContain("Nothing matches your search");
				await expect(view.container).toHaveNoAxeViolations();
				table.button("Clear search").element().focus();
				await userEvent.keyboard("{Enter}");
				await expect.poll(table.names).toHaveLength(10);
				expect(table.search().value).toBe("");
				expect(document.activeElement).toBe(table.search());
			},
		);

		it(
			`sort: orders every row both ways, with no total last, and keeps focus, ${look}`,
			interactive,
			async () => {
				const { table } = await open();
				const totals = () =>
					table
						.all('[data-slot="row"]')
						.map((row) => row.querySelectorAll('[data-slot="cell"]')[0]!.textContent.trim());
				const total = table.button("Total");
				await userEvent.click(total);
				await expect.poll(() => totals()[0]).toBe("2");
				expect(document.activeElement).toBe(total.element());
				await userEvent.keyboard("{Enter}");
				await expect.poll(() => totals()[0]).toBe("99");
				expect(document.activeElement).toBe(total.element());
				await table.press("Page 5");
				await expect.poll(() => totals().slice(-5)).toEqual(["", "", "", "", ""]);
				// A column that says it can't be sorted has no button.
				expect(table.all('[data-slot="sort"]')).toHaveLength(2);
			},
		);

		it(
			`selection: lasts across pages and searches, and goes to the bulk actions, ${look}`,
			interactive,
			async () => {
				const { view, table } = await open();
				expect(table.bulk()).toBeUndefined();
				await table.check(1);
				await expect.poll(table.bulk).toContain("1 selected");
				await table.press("Page 2");
				await expect.poll(() => table.names()[0]).toBe("Ada 11");
				await expect.poll(table.boxes).toBe("ooooooooooo");
				// The header's box takes the rows of the page.
				await table.check(0);
				await expect.poll(table.bulk).toContain("11 selected");
				await expect.poll(table.boxes).toBe("xxxxxxxxxxx");
				await table.type("zoe");
				await expect.poll(table.boxes).toBe("ooooo");
				expect(table.bulk()).toContain("11 selected");
				await table.check(4);
				await expect.poll(table.bulk).toContain("12 selected");
				await table.press("Archive");
				const ids = () =>
					view.container.querySelector("output")!.textContent.trim().split(" ").sort();
				await expect
					.poll(ids)
					.toEqual(["o1", ...Array.from({ length: 10 }, (_, n) => `o${n + 11}`), "o47"].sort());
				await table.type("");
				await expect.poll(table.boxes).toBe("-xooooooooo");
			},
		);

		it(
			`keeps a page's selection through a new order from another page, ${look}`,
			interactive,
			async () => {
				const { view, table } = await open();
				await table.check(0);
				await expect.poll(table.bulk).toContain("10 selected");
				await table.press("Page 2");
				await expect.poll(() => table.names()[0]).toBe("Ada 11");
				await userEvent.click(table.button("Total"));
				await wait();
				let changes = 0;
				const observer = new MutationObserver((records) => {
					changes += records.length;
				});
				observer.observe(view.container, { attributes: true, childList: true, subtree: true });
				await wait();
				observer.disconnect();
				expect(changes).toBe(0);
				expect(table.bulk()).toContain("10 selected");
			},
		);

		it(`keeps part of a page's selection through a new order, ${look}`, interactive, async () => {
			const { view, table } = await open();
			await table.press("Page 2");
			await expect.poll(() => table.names()[0]).toBe("Ada 11");
			await table.check(0);
			await expect.poll(table.bulk).toContain("10 selected");
			await table.check(3);
			await expect.poll(table.bulk).toMatch(/^9 selected/);
			await userEvent.click(table.button("Total"));
			await wait();
			const kept = [11, 12, 14, 15, 16, 17, 18, 19, 20];
			// The first page of the new order has some of them, so the header's box is mixed.
			const row = (name: string) => (kept.includes(Number(name.split(" ")[1])) ? "x" : "o");
			const rows = table.names().map(row).join("");
			expect(rows).toContain("x");
			expect(table.boxes()).toBe(`-${rows}`);
			expect(table.bulk()).toMatch(/^9 selected/);
			await table.press("Archive");
			await expect
				.poll(() => view.container.querySelector("output")!.textContent.trim().split(" ").sort())
				.toEqual(kept.map((n) => `o${n}`));
		});
	}
});
