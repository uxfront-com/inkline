import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { narrow } from "../narrow";
import TablePagesCase from "./TablePagesCase.uf.tsx";

describeTargets("table/table-pages", () => {
	it("renders the same on every target", async () => {
		const view = await mount(TablePagesCase);
		await narrow(view);
		await view.expectParity("start");
		await expect(view.container).toHaveNoAxeViolations();
	});

	for (const id of ["styled", "headless"]) {
		it(
			`table/selection-kept: turning the page both ways keeps what's selected on each, ${id}`,
			{ requires: ["interactivity"] },
			async () => {
				const view = await mount(TablePagesCase);
				const inputs = () => [
					...view.container.querySelectorAll<HTMLInputElement>(`#${id} input[type="checkbox"]`),
				];
				/** The header's box, then each row's: `x` for checked, `-` for mixed, `o` for neither. */
				const boxes = () =>
					inputs()
						.map((input) => (input.indeterminate ? "-" : input.checked ? "x" : "o"))
						.join("");
				const selected = () =>
					view.container
						.querySelector(`#in-${id}`)!
						.textContent.split(",")
						.filter(Boolean)
						.sort()
						.join("");
				const turn = () => userEvent.click(view.getByRole("button", { name: "Turn the page" }));
				const press = (index: number) => userEvent.click(inputs()[index]!);

				await expect.poll(boxes).toBe("ooo");
				await press(1);
				await expect.poll(boxes).toBe("-xo");
				await turn();
				await expect.poll(boxes).toBe("ooo");
				expect(selected()).toBe("a");
				await press(0);
				await expect.poll(boxes).toBe("xxx");
				await expect.poll(selected).toBe("acd");
				await press(2);
				await expect.poll(boxes).toBe("-xo");
				await turn();
				await expect.poll(boxes).toBe("-xo");
				await expect.poll(selected).toBe("ac");
				await press(0);
				await expect.poll(boxes).toBe("xxx");
				await press(0);
				await expect.poll(boxes).toBe("ooo");
				await expect.poll(selected).toBe("c");
				await turn();
				await expect.poll(boxes).toBe("-xo");
			},
		);
	}
});
