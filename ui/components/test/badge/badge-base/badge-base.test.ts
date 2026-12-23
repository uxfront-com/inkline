import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import BadgeBaseCase from "./BadgeBaseCase.uf.tsx";

describeTargets("badge/badge-base", () => {
	it("shows its label, and its slot over the label", async () => {
		const view = await mountScenario(BadgeBaseCase, "default");
		await view.expectParity("default");
		// Two `<span>`s with no space between them and no stylesheet, so their text runs together. The
		// recipe's `inline-flex` keeps badges apart.
		await expect.element(view.locator).toHaveAriaTree(`
      - text: From the propFrom the slot
    `);
		await expect.element(view.locator).toHaveNoAxeViolations();
		await expect.element(view.getByText("Overridden")).not.toBeInTheDocument();
	});
});
