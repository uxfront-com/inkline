import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import TableDialogCase from "./TableDialogCase.uf.tsx";

describeTargets("table/table-dialog", () => {
	it(
		"table/sort-announced: a sort in a modal dialog is said inside it, where people can hear it",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mount(TableDialogCase);
			const dialog = view.container.querySelector("dialog")!;
			await expect.poll(() => dialog.matches(":modal")).toBe(true);
			const sort = dialog.querySelector<HTMLElement>('[data-slot="sort"]')!;
			sort.focus();
			await userEvent.keyboard("{Enter}");
			await expect
				.poll(() => dialog.querySelector("[data-inkline-announcer]")?.textContent)
				.toBe("Sorted by Name, ascending");
			await userEvent.keyboard("{Enter}");
			await expect
				.poll(() =>
					[...dialog.querySelectorAll('[data-slot="name"]')].map((name) => name.textContent),
				)
				.toEqual(["Alan", "Ada"]);
			expect(document.activeElement).toBe(sort);
		},
	);
});
