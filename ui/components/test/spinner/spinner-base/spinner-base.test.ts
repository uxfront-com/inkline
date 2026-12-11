import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import SpinnerBaseCase from "./SpinnerBaseCase.uf.tsx";

describeTargets("spinner/spinner-base", () => {
	it("spinner/decorative is hidden from assistive technologies, with no role or name", async () => {
		const view = await mountScenario(SpinnerBaseCase, "default");
		await view.expectParity("default");
		await expect.element(view.locator).toHaveAriaTree(`
      - status: Saving draft
    `);
		await expect.element(view.locator).toHaveNoAxeViolations();
		const spinner = view.container.querySelector("svg");
		expect(spinner?.getAttribute("aria-hidden")).toBe("true");
		for (const name of ["role", "aria-label", "aria-labelledby", "title"]) {
			expect(spinner?.hasAttribute(name), name).toBe(false);
		}
		expect(spinner?.querySelector("title")).toBeNull();
	});

	it("spinner/root-element takes its parent's class and attributes on the <svg>", async () => {
		const view = await mountScenario(SpinnerBaseCase, "default");
		await view.expectParity("default-2");
		const spinner = view.container.querySelector('[data-slot="spinner"]');
		expect(spinner?.localName).toBe("svg");
		expect(spinner?.getAttribute("class")).toBe("custom");
		expect(spinner?.getAttribute("viewBox")).toBe("0 0 16 16");
	});

	it("spinner/deterministic-dom and data-attributes render the same parts, in order, with no id", async () => {
		const first = await mount(SpinnerBaseCase);
		await first.expectParity("default-3");
		const html = first.html();
		const spinner = first.container.querySelector("svg");
		expect(
			[...(spinner?.children ?? [])].map(
				(part) => `${part.localName}[${part.getAttribute("data-slot")}]`,
			),
		).toEqual(["circle[track]", "path[indicator]"]);
		expect(first.container.querySelector("[id]")).toBeNull();
		await first.unmount();
		const second = await mount(SpinnerBaseCase);
		expect(second.html()).toBe(html);
	});

	it("spinner/current-color draws both parts in the text's color", async () => {
		const view = await mountScenario(SpinnerBaseCase, "default");
		await view.expectParity("default-4");
		for (const part of view.container.querySelectorAll("svg > *")) {
			expect(part.getAttribute("fill")).toBe("none");
			expect(getComputedStyle(part).stroke).toBe("rgb(180, 30, 60)");
		}
	});
});
