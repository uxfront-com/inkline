import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { expectSaid, listen, tableIn, wait } from "../page";
import DataTableStateCase from "./DataTableStateCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

describeTargets("data-table/data-table-state", () => {
	for (const base of [false, true]) {
		const look = base ? "base" : "styled";
		const open = async () => {
			const view = await mount(DataTableStateCase, { props: { base } });
			const table = tableIn(view);
			await expect.poll(table.search).toBeTruthy();
			const state = () => view.container.querySelector("output")!.textContent.trim();
			// The region is there before the first message, and nothing is on its way to it.
			await userEvent.click(table.search());
			await wait();
			return { view, table, state };
		};

		it(
			`starts in the page's state and reports each change to it, ${look}`,
			interactive,
			async () => {
				const { table, state } = await open();
				// By customer, the other way round: the 4 Zoës are first, then the last Adas.
				expect(table.names()).toEqual(["Ada 49", "Ada 48", "Ada 46", "Ada 45", "Ada 44"]);
				expect(table.bulk()).toContain("1 ausgewählt");
				await userEvent.fill(table.search(), "zoe");
				await expect.poll(state).toBe("zoe|customer descending|1|o3");
				await table.press("Total");
				await expect.poll(state).toBe("zoe|total ascending|1|o3");
				await table.check(1);
				await expect.poll(state).toMatch(/^zoe\|total ascending\|1\|o3 o\d+$/);
			},
		);

		it(
			`takes a search the page sets, and a page of it set with it, ${look}`,
			interactive,
			async () => {
				const { table, state } = await open();
				await table.press("Search");
				await expect.poll(state).toBe("ada|customer descending|1|o3");
				await table.press("Restore");
				await expect.poll(state).toBe("|customer descending|3|o3");
				await wait();
				expect(state()).toBe("|customer descending|3|o3");
				await expect.poll(() => table.names()[0]).toBe("Ada 43");
			},
		);

		it(
			`says new rows once, that arrive while the old ones stay, ${look}`,
			interactive,
			async () => {
				const { table } = await open();
				const { said, stop } = listen();
				await table.press("Load");
				await expectSaid(said, ["Lädt"]);
				expect(table.names()).toHaveLength(5);
				await table.press("Arrive");
				await expectSaid(said, ["Lädt"]);
				await table.press("End");
				await expectSaid(said, ["Lädt", "53 Zeilen"]);
				// Then a search says its own count.
				await table.press("Search");
				await expectSaid(said, ["Lädt", "53 Zeilen", "49 Zeilen"]);
				stop();
			},
		);

		it(`says a search made while rows load once they're there, ${look}`, interactive, async () => {
			const { table } = await open();
			const { said, stop } = listen();
			await table.press("Load");
			await table.press("Search");
			await expectSaid(said, ["Lädt"]);
			await table.press("End");
			await expectSaid(said, ["Lädt", "46 Zeilen"]);
			stop();
		});

		it(`shows and says a failure, and keeps the rows, ${look}`, interactive, async () => {
			const { view, table } = await open();
			const { said, stop } = listen();
			await table.press("Fail");
			await expectSaid(said, ["Offline"]);
			expect(view.container.querySelector("strong")!.textContent).toBe("Offline");
			expect(table.names()).toHaveLength(5);
			await userEvent.fill(table.search(), "zoe");
			await expectSaid(said, ["Offline", "4 Zeilen"]);
			stop();
		});

		it(
			`counts only the rows that are left, and gives the table focus when the bar goes, ${look}`,
			interactive,
			async () => {
				const { view, table } = await open();
				table.button("Remove").element().focus();
				await userEvent.keyboard("{Enter}");
				await expect.poll(table.bulk).toBeUndefined();
				await expect.poll(() => document.activeElement).toBe(view.container.querySelector("table"));
				await userEvent.tab();
				expect(view.container.querySelector("table")!.hasAttribute("tabindex")).toBe(false);
			},
		);

		it(`leaves focus where the page puts it as the bar goes, ${look}`, interactive, async () => {
			const { table } = await open();
			table.button("Move").element().focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(table.bulk).toBeUndefined();
			await wait();
			expect(document.activeElement).toBe(table.button("Load").element());
		});

		it(`takes no focus for a bar people had left, ${look}`, interactive, async () => {
			const { table } = await open();
			const remove = table.button("Remove").element();
			remove.focus();
			remove.blur();
			await wait();
			// From a script, so the press moves no focus.
			table
				.button("Drop")
				.element()
				.dispatchEvent(new MouseEvent("click", { bubbles: true }));
			await expect.poll(table.bulk).toBeUndefined();
			await wait();
			expect(document.activeElement).toBe(document.body);
		});

		it(`uses the page's words and slots, ${look}`, interactive, async () => {
			const { view, table } = await open();
			expect(table.search().getAttribute("aria-label")).toBe("Bestellungen suchen");
			expect(view.container.querySelectorAll("th i")).toHaveLength(4);
			// A search that leaves nothing says so in the page's words, and not with its `empty` slot.
			await userEvent.fill(table.search(), "niemand");
			await expect
				.poll(() => view.container.querySelector('[data-slot="no-match"]')?.textContent)
				.toContain("Keine Treffer");
			expect(view.container.querySelector("em")).toBeNull();
			await table.press("Suche leeren");
			await expect.poll(table.names).toHaveLength(5);
			await table.press("None");
			await expect.poll(() => view.container.querySelector("em")?.textContent).toBe("Nichts");
		});

		it(`starts a new order on its first page, ${look}`, interactive, async () => {
			const { table, state } = await open();
			await table.press("Total");
			await expect.poll(state).toBe("|total ascending|1|o3");
		});

		it(`moves to the last page when the rows of its page go, ${look}`, interactive, async () => {
			const { table, state } = await open();
			await table.press("None");
			await expect.poll(state).toBe("|customer descending|1|o3");
		});
	}
});
