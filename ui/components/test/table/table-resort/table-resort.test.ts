import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import TableResortCase from "./TableResortCase.uf.tsx";

const settle = () => new Promise((resolve) => setTimeout(resolve, 200));

// A, B and C are on the first page. After `Mixed` it has A, D and B, and after `Turned` D, E and F.
// Between the two, `Turned` gives the table A, B and C for a moment, which are all selected.
const SORTS = [
	{ column: "Mixed", press: [0], ids: "abc", boxes: "-xox" },
	{ column: "Turned", press: [0], ids: "abc", boxes: "oooo" },
	{ column: "Mixed", press: [0, 2], ids: "ac", boxes: "-xoo" },
	{ column: "Turned", press: [0, 2], ids: "ac", boxes: "oooo" },
];

describeTargets("table/table-resort", () => {
	for (const base of [false, true]) {
		for (const { column, press, ids, boxes } of SORTS) {
			it(
				`table/selection-kept: ${column} from the second page keeps ${ids}, ${base ? "base" : "styled"}`,
				{ requires: ["interactivity"] },
				async () => {
					const view = await mount(TableResortCase, { props: { base } });
					const inputs = () => [
						...view.container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
					];
					const shown = () =>
						inputs()
							.map((input) => (input.indeterminate ? "-" : input.checked ? "x" : "o"))
							.join("");
					// Not a set, so an id that's there twice fails.
					const selected = () =>
						view.container.querySelector("output")!.textContent.split(",").sort().join("");
					for (const index of press) {
						await userEvent.click(inputs()[index]!);
						await settle();
					}
					expect(selected()).toBe(ids);
					await userEvent.click(view.getByRole("button", { name: "Next" }));
					await expect.poll(shown).toBe("oooo");
					await userEvent.click(view.getByRole("button", { name: column }));
					await settle();
					let changes = 0;
					const observer = new MutationObserver((records) => {
						changes += records.length;
					});
					observer.observe(view.container, {
						attributes: true,
						characterData: true,
						childList: true,
						subtree: true,
					});
					await settle();
					observer.disconnect();
					expect({ changes, ids: selected(), boxes: shown() }).toEqual({ changes: 0, ids, boxes });
				},
			);
		}
	}
});
