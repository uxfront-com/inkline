import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import BreadcrumbBaseCase from "./BreadcrumbBaseCase.uf.tsx";

const nav = (view: Pick<View, "container">) => view.container.querySelector<HTMLElement>("nav")!;

describeTargets("breadcrumb/breadcrumb-base", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["plain", "sized", "slots"]) {
			const view = await mountScenario(BreadcrumbBaseCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it('"breadcrumb/data-attributes": it has no classes of its own, and data-size and data-color only when given', async () => {
		const view = await mountScenario(BreadcrumbBaseCase, "plain");
		expect([...nav(view).classList]).toEqual(["mine"]);
		expect(nav(view).querySelectorAll("[class]")).toHaveLength(0);
		expect(nav(view).hasAttribute("data-size")).toBe(false);
		expect(nav(view).hasAttribute("data-color")).toBe(false);
		await view.unmount();
		const sized = await mountScenario(BreadcrumbBaseCase, "sized");
		expect(nav(sized).getAttribute("data-size")).toBe("lg");
		expect(nav(sized).getAttribute("data-color")).toBe("neutral");
	});

	it('"breadcrumb/steps-are-links": each step is the headless Link, and the last is the current page', async () => {
		const view = await mountScenario(BreadcrumbBaseCase, "plain");
		const links = [...nav(view).querySelectorAll("a")];
		expect(links.map((link) => link.getAttribute("href"))).toEqual([
			"#home",
			"#headphones",
			"#studio-one",
		]);
		expect(links.map((link) => link.getAttribute("aria-current"))).toEqual([null, null, "page"]);
		for (const link of links) {
			expect(link.querySelector('[data-slot="label"]')).not.toBeNull();
		}
	});

	it('"breadcrumb/collapsed-steps": Enter opens them with no recipe and no script', async () => {
		const view = await mountScenario(BreadcrumbBaseCase, "sized");
		const details = nav(view).querySelector("details")!;
		details.querySelector("summary")!.focus();
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => details.open).toBe(true);
		await expect.element(view.getByRole("link", { name: "Headphones" })).toBeVisible();
	});

	it('"breadcrumb/router-links": both slots reach the collapsed steps too', async () => {
		const view = await mountScenario(BreadcrumbBaseCase, "slots");
		expect(nav(view).querySelectorAll("a.my-link")).toHaveLength(3);
		expect(nav(view).querySelectorAll("a")).toHaveLength(3);
		expect(nav(view).querySelectorAll('[data-slot="separator"] > b')).toHaveLength(3);
		expect(nav(view).querySelector("details a")!.textContent?.trim()).toBe("Headphones");
	});
});
