import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import LinkBaseCase from "./LinkBaseCase.uf.tsx";

type Page = Pick<View, "container">;
const link = (view: Page) => view.container.querySelector<HTMLAnchorElement>("a")!;

describeTargets("link/link-base", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["link", "icons", "new-tab", "placeholder", "mirrored"]) {
			const view = await mountScenario(LinkBaseCase, scenario);
			await view.expectParity(scenario);
			expect(link(view).querySelector('[data-slot="label"]')).not.toBeNull();
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("has no class of its own, and writes data-variant and data-color only when they're given", async () => {
		const view = await mountScenario(LinkBaseCase, "link");
		expect([...link(view).classList]).toEqual(["mine"]);
		expect(link(view).id).toBe("mine");
		expect(link(view).hasAttribute("data-variant")).toBe(false);
		expect(link(view).hasAttribute("data-color")).toBe(false);
		await view.unmount();
		const mirrored = await mountScenario(LinkBaseCase, "mirrored");
		expect(link(mirrored).getAttribute("data-variant")).toBe("standalone");
		expect(link(mirrored).getAttribute("data-color")).toBe("neutral");
	});

	it('"link/new-tab-words": has the words with no recipe too, and none without an href', async () => {
		const view = await mountScenario(LinkBaseCase, "new-tab");
		await expect
			.element(view.getByRole("link", { name: "Tax rates (opens in new tab)", exact: true }))
			.toBeVisible();
		await view.unmount();
		const placeholder = await mountScenario(LinkBaseCase, "placeholder");
		expect(link(placeholder).textContent?.trim()).toBe("Invoices");
	});

	it('"link/decorative-icons": hides its icons, and names the link after its slotted text', async () => {
		const view = await mountScenario(LinkBaseCase, "icons");
		for (const name of ["leading", "trailing"]) {
			const part = link(view).querySelector(`[data-slot="${name}"]`)!;
			expect(part.getAttribute("aria-hidden")).toBe("true");
			expect(part.querySelector(`[data-icon="${name}"]`)).not.toBeNull();
		}
		await expect.element(view.getByRole("link", { name: "Invoices", exact: true })).toBeVisible();
	});
});
