import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import StepperBaseCase from "./StepperBaseCase.uf.tsx";

const root = (view: Pick<View, "container">) =>
	view.container.querySelector<HTMLElement>("[data-orientation]")!;

describeTargets("stepper/stepper-base", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["plain", "full"]) {
			const view = await mountScenario(StepperBaseCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("stepper/data-attributes: it has no classes of its own, and data-color only when given", async () => {
		const view = await mountScenario(StepperBaseCase, "plain");
		expect([...root(view).classList]).toEqual(["mine"]);
		expect(root(view).querySelectorAll("[class]")).toHaveLength(0);
		expect(root(view).dataset).toMatchObject({ orientation: "horizontal", size: "md" });
		expect(root(view).hasAttribute("data-color")).toBe(false);
	});

	it(
		"stepper/goes-back: a button sets the bound value with no recipe",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(StepperBaseCase, "full");
			await userEvent.click(root(view).querySelector("button")!);
			await expect.poll(() => view.container.querySelector("output")!.textContent).toBe("address");
		},
	);
});
