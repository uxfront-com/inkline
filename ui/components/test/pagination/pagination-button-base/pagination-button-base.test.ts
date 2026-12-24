import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import PaginationButtonBaseCase from "./PaginationButtonBaseCase.uf.tsx";

const buttons = (view: Pick<View, "container">) => [
	...view.container.querySelectorAll<HTMLButtonElement>("button"),
];

describeTargets("pagination/pagination-button-base", () => {
	it("renders the same on every target, with no axe violations", async () => {
		const view = await mountScenario(PaginationButtonBaseCase, "default");
		await view.expectParity("default");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("pagination/data-attributes: says what each one is and where it goes, in Inkline's Button", async () => {
		const view = await mountScenario(PaginationButtonBaseCase, "default");
		expect(buttons(view).map(({ type, dataset }) => [type, dataset.kind, dataset.page])).toEqual([
			["button", "previous", "0"],
			["button", "page", "1"],
			["button", "page", "2"],
			["button", "next", "2"],
		]);
		// The Button's own part, around what's inside.
		for (const button of buttons(view)) {
			expect(button.querySelectorAll(':scope > [data-slot="label"]')).toHaveLength(1);
		}
	});

	it("pagination/ends-keep-focus: a disabled one is aria-disabled, and still takes focus", async () => {
		const view = await mountScenario(PaginationButtonBaseCase, "default");
		const [previous, , , next] = buttons(view);
		expect(previous!.getAttribute("aria-disabled")).toBe("true");
		expect(previous!.disabled).toBe(false);
		expect(next!.hasAttribute("aria-disabled")).toBe(false);
		previous!.focus();
		expect(document.activeElement).toBe(previous);
	});

	it("pagination/page-names: takes its name from ariaLabel, or from its text", async () => {
		const view = await mountScenario(PaginationButtonBaseCase, "default");
		for (const name of ["Previous", "Page 1", "2", "Next"]) {
			await expect.element(view.getByRole("button", { name, exact: true })).toBeInTheDocument();
		}
		const current = buttons(view)[1]!;
		expect(current.getAttribute("aria-current")).toBe("page");
		expect([...current.classList]).toEqual(["mine"]);
	});

	it("pagination/decorative-icons: draws an arrow only on Previous and Next, and hides it", async () => {
		const view = await mountScenario(PaginationButtonBaseCase, "default");
		expect(
			buttons(view).map((button) =>
				[...button.querySelectorAll("svg")].map((icon) => icon.getAttribute("aria-hidden")),
			),
		).toEqual([["true"], [], [], ["true"]]);
	});
});
