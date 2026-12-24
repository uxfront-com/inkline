import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import PaginationBaseCase from "./PaginationBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// Each message stays in the page's live region for 5 seconds, so every test starts with it empty.
afterEach(async () => {
	await new Promise((resolve) => setTimeout(resolve, 120));
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

type Page = Pick<View, "container">;
const nav = (view: Page) => view.container.querySelector<HTMLElement>("nav")!;
const find = (view: Page, selector: string) => nav(view).querySelector<HTMLElement>(selector)!;
const pageOf = (view: Page) => view.container.querySelector("output")!.textContent;
const heard = () => document.querySelector("[data-inkline-announcer]")?.textContent ?? "";

describeTargets("pagination/pagination-base", () => {
	it("renders the same on every target, with no axe violations", async () => {
		for (const scenario of ["buttons", "links", "own"] as const) {
			const view = await mountScenario(PaginationBaseCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("has no classes of its own, and none of the look's attributes", async () => {
		const view = await mountScenario(PaginationBaseCase, "links");
		expect([...nav(view).classList]).toEqual(["mine"]);
		expect(nav(view).querySelectorAll("[class]")).toHaveLength(0);
		expect(Object.keys(nav(view).dataset)).not.toContain("variant");
	});

	it(
		"pagination/ends-keep-focus: Next and Previous keep their focus to the last page and back",
		interactive,
		async () => {
			const view = await mountScenario(PaginationBaseCase, "buttons");
			for (const [kind, end, step] of [
				["next", 10, 1],
				["previous", 1, -1],
			] as const) {
				const control = find(view, `[data-kind="${kind}"]`);
				control.focus();
				for (let page = Number(pageOf(view)) + step; page !== end + step; page += step) {
					await userEvent.keyboard("{Enter}");
					await expect
						.poll(() => find(view, "[aria-current]").textContent.trim())
						.toBe(String(page));
					expect(document.activeElement).toBe(control);
				}
				await expect.poll(() => control.getAttribute("aria-disabled")).toBe("true");
			}
		},
	);

	it(
		"changes the page, announces it and keeps focus with items of your own",
		interactive,
		async () => {
			const view = await mountScenario(PaginationBaseCase, "own");
			expect(nav(view).querySelectorAll("[data-kind]")).toHaveLength(3);
			const last = view.getByRole("button", { name: "Invoices from 2026" });
			const button = last.element() as HTMLElement;
			button.focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => pageOf(view)).toBe("3");
			await expect.poll(() => button.getAttribute("aria-current")).toBe("page");
			expect(document.activeElement).toBe(button);
			await expect.poll(heard).toBe("Page 3");
		},
	);
});
