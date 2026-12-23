import { describeTargets, it, mount } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import BadgeCase from "./BadgeCase.uf.tsx";

describeTargets("badge/badge", () => {
	it("shows its label, and its slot over the label", async () => {
		const view = await mount(BadgeCase);
		await view.expectParity("default");
		// Two `<span>`s with no space between them and no stylesheet, so their text runs together. The
		// recipe's `inline-flex` keeps badges apart.
		await expect.element(view.locator).toHaveAriaTree(`
      - text: From the propFrom the slot
    `);
		await expect.element(view.locator).toHaveNoAxeViolations();
		await expect.element(view.getByText("Overridden")).not.toBeInTheDocument();
	});

	it("styles the headless root with the recipe", async () => {
		const plain = await mount(BadgeCase);
		await plain.expectParity("default-2");
		const root = (view: Pick<View, "container">) => view.container.querySelector(".badge")!;
		const base = root(plain).className;
		await plain.unmount();
		const view = await mount(BadgeCase, {
			props: { color: "error", variant: "outline", size: "xl" },
		});
		await view.expectParity("styled");
		expect(root(view).className).not.toBe(base);
	});
});
