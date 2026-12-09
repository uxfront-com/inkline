import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import CheckboxGroupBaseCase from "./CheckboxGroupBaseCase.uf.tsx";

describeTargets("checkbox/checkbox-group-base", () => {
	it("checkbox-group/fieldset names the group with its legend, its first child", async () => {
		const view = await mountScenario(CheckboxGroupBaseCase, "default");
		await view.expectParity("default");
		await expect.element(view.locator).toHaveAriaTree(`
      - group "Which emails would you like?":
        - text: Which emails would you like?
        - checkbox "Product news"
        - text: Product news
        - checkbox "Tips and guides"
        - text: Tips and guides
    `);
		await expect.element(view.locator).toHaveNoAxeViolations();
		const fieldset = view.container.querySelector("fieldset");
		expect(fieldset?.firstElementChild?.localName).toBe("legend");
		expect(fieldset?.firstElementChild?.getAttribute("data-slot")).toBe("legend");
		expect(fieldset?.hasAttribute("aria-invalid")).toBe(false);
	});

	it("fills its legend from the default slot", async () => {
		const view = await mountScenario(CheckboxGroupBaseCase, "slotted");
		await view.expectParity("slotted");
		await expect.element(view.getByRole("group", { name: "Pick your emails" })).toBeInTheDocument();
	});

	it("checkbox-group/disabled-inert disables the fieldset, and every box in it", async () => {
		const view = await mountScenario(CheckboxGroupBaseCase, "disabled");
		await view.expectParity("disabled");
		expect((view.container.querySelector("fieldset") as HTMLFieldSetElement).disabled).toBe(true);
		await expect.element(view.getByRole("checkbox", { name: "Product news" })).toBeDisabled();
		await expect.element(view.getByRole("checkbox", { name: "Tips and guides" })).toBeDisabled();
	});

	it("checkbox-group/described marks the fieldset invalid and links its error", async () => {
		const view = await mountScenario(CheckboxGroupBaseCase, "invalid");
		await view.expectParity("invalid");
		const group = view.getByRole("group", { name: "Which emails would you like?" });
		await expect.element(group).toHaveAttribute("aria-invalid", "true");
		await expect
			.element(group)
			.toHaveAccessibleDescription("Pick at least one email to sign up for");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});
});
