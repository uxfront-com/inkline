import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import TabsBaseCase from "./TabsBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const listOf = (view: Page) => view.container.querySelector<HTMLElement>('[role="tablist"]')!;
const rootOf = (view: Page) => listOf(view).parentElement!;
const tabsOf = (view: Page) => [...listOf(view).querySelectorAll<HTMLElement>('[role="tab"]')];
const panel = (view: Page, value: string) =>
	view.container.querySelector<HTMLElement>(`[id="account-${value}"]`)!;

describeTargets("tabs/tabs-base", () => {
	it("tabs/data-attributes: the headless Tabs render every part, with no class", async () => {
		const view = await mountScenario(TabsBaseCase, "default");
		expect(rootOf(view).className).toBe("");
		expect(rootOf(view).dataset).toMatchObject({
			orientation: "horizontal",
			activation: "automatic",
			size: "md",
		});
		expect([...rootOf(view).children].map((part) => (part as HTMLElement).dataset.slot)).toEqual([
			"list",
			"panels",
		]);
		expect(tabsOf(view).map((tab) => tab.textContent?.trim())).toEqual([
			"Profile",
			"Team",
			"Security",
		]);
		expect(listOf(view).querySelector('[data-slot="leading"]')).toBeNull();
	});

	it(
		"renders each scenario the same on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of ["default", "slots"] as const) {
				const view = await mountScenario(TabsBaseCase, scenario);
				expect(tabsOf(view)).toHaveLength(3);
				await view.expectParity(scenario);
				await view.unmount();
			}
		},
	);

	it("opens tabs with the keyboard and a press, with no styles", interactive, async () => {
		const view = await mountScenario(TabsBaseCase, "default");
		tabsOf(view)[0]!.focus();
		await userEvent.keyboard("{End}");
		await expect.poll(() => panel(view, "profile").checkVisibility()).toBe(false);
		expect(panel(view, "security").checkVisibility()).toBe(true);
		await userEvent.click(tabsOf(view)[0]!);
		await expect.poll(() => panel(view, "profile").checkVisibility()).toBe(true);
	});
});
