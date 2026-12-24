import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { narrow } from "../narrow";
import TableEditCase from "./TableEditCase.uf.tsx";

describeTargets("table/table-edit", () => {
	it("renders the same on every target", async () => {
		const view = await mount(TableEditCase);
		await narrow(view);
		await view.expectParity("start");
		await expect(view.container).toHaveNoAxeViolations();
	});

	it(
		"table/custom-cells and table/stable-rows: a row that changes updates its cells, and keeps its element",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mount(TableEditCase);
			const tables = ["text", "element", "component", "headless"].map((id) =>
				view.container.querySelector(`#${id}`)!,
			);
			const statuses = () =>
				tables.map((table) =>
					[...table.querySelectorAll('[data-slot="cell"]')].map((cell) => cell.textContent.trim()),
				);
			const row = (table: Element) => table.querySelector('[data-slot="row"]');
			const before = tables.map(row);
			await userEvent.click(view.getByRole("button", { name: "Accept" }));
			await expect.poll(statuses).toEqual(tables.map(() => ["Active", "Invited"]));
			expect(tables.map(row).every((element, index) => element === before[index])).toBe(true);
			expect(tables[1]!.querySelector("i")!.getAttribute("data-status")).toBe("Active");
		},
	);
});
