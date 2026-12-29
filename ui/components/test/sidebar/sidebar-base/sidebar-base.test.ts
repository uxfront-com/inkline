import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import SidebarBaseCase from "./SidebarBaseCase.uf.tsx";

describeTargets("sidebar/sidebar-base", () => {
	it("renders each scenario the same on every target", async () => {
		for (const scenario of ["default", "plain"]) {
			const view = await mountScenario(SidebarBaseCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("gives each part the class it's told to, and no class of its own", async () => {
		const view = await mountScenario(SidebarBaseCase, "default");
		const classes = (name: string) =>
			view.container.querySelector(`[data-slot="${name}"]`)?.getAttribute("class");
		expect(view.container.querySelector("nav")?.className).toBe("mine");
		expect(classes("content")).toBe("list");
		expect(view.container.querySelector("#app-home")?.className).toBe("link");
		expect(classes("badge")).toBe("count");
		expect(classes("list") ?? "").toBe("");
	});

	it("has no bar, fold button or Drawer when none is asked for, and marks no page", async () => {
		const view = await mountScenario(SidebarBaseCase, "plain");
		expect(
			view.container.querySelector('[data-slot="bar"], [data-slot="toggle"], dialog'),
		).toBeNull();
		expect(view.container.querySelector("[aria-current]")).toBeNull();
		expect(view.container.querySelector("nav")?.hasAttribute("data-drawer")).toBe(false);
	});
});
