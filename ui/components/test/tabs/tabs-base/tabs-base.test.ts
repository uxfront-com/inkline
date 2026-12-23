import { currentTarget, describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect, vi } from "vitest";
import { userEvent } from "vitest/browser";

import ITabsBase from "../../../src/components/tabs/headless/ITabsBase.uf.tsx";
import type { TabItem } from "../../../src/components/tabs/types.ts";
import TabsBaseCase from "./TabsBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const listOf = (view: Page) => view.container.querySelector<HTMLElement>('[role="tablist"]')!;
const rootOf = (view: Page) => listOf(view).parentElement!;
const tabsOf = (view: Page) => [...listOf(view).querySelectorAll<HTMLElement>('[role="tab"]')];
const panel = (view: Page, value: string) =>
	view.container.querySelector<HTMLElement>(`[id="account-${value}"]`)!;

const hiddenOf = (view: Page) =>
	[...rootOf(view).querySelectorAll('[data-slot="item"]')].map((item) =>
		item.getAttribute("hidden"),
	);

const list = (): Array<TabItem> => [
	{ value: "profile", label: "Profile" },
	{ value: "security", label: "Security" },
];

/** A list as an app keeps it, which Vue and Svelte follow when it's changed in place. */
async function appList(): Promise<Array<TabItem>> {
	if (currentTarget() === "vue") {
		return (await import("vue")).reactive(list());
	}
	if (currentTarget() === "svelte") {
		return (await import("./list.svelte.ts")).svelteList(list());
	}
	return list();
}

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

	it("tabs/controllable: says nothing when people press the open tab", interactive, async () => {
		const reported = vi.fn();
		// How each of these hears of a change. The harness can't pass the others a listener.
		const listener = {
			react: "onValueChange",
			solid: "onValueChange",
			vue: "onUpdate:value",
		}[currentTarget()];
		const props = { id: "account", label: "Account", tabs: list() };
		const view = await mount(ITabsBase, {
			props: listener ? { ...props, [listener]: reported } : props,
		});
		await userEvent.click(tabsOf(view)[0]!);
		await userEvent.click(tabsOf(view)[1]!);
		await userEvent.click(tabsOf(view)[1]!);
		await expect.poll(() => tabsOf(view)[1]!.getAttribute("aria-selected")).toBe("true");
		expect(reported.mock.calls).toEqual(listener ? [["security"]] : []);
	});

	it(
		"tabs/one-panel-exposed: hides closed panels again when the page passes new tabs",
		interactive,
		async () => {
			const view = await mount(TabsBaseCase, { props: { tabs: list() } });
			await expect.poll(() => hiddenOf(view)).toEqual([null, "until-found"]);
			// The same tabs in new objects, which a framework can draw as new elements.
			await view.rerender({ tabs: list() });
			await expect.poll(() => hiddenOf(view)).toEqual([null, "until-found"]);
			await view.rerender({ tabs: [...list(), { value: "billing", label: "Billing" }] });
			await expect.poll(() => hiddenOf(view)).toEqual([null, "until-found", "until-found"]);
			await view.expectParity("new-tabs");
		},
	);

	it(
		"tabs/one-panel-exposed: hides the panel of a tab the page adds or disables in place",
		interactive,
		async () => {
			const tabs = await appList();
			const view = await mount(TabsBaseCase, { props: { tabs } });
			await expect.poll(() => hiddenOf(view)).toEqual([null, "until-found"]);
			// The other frameworks follow a new list alone.
			if (!["vue", "svelte"].includes(currentTarget())) {
				return;
			}
			tabs.push({ value: "billing", label: "Billing" });
			await expect.poll(() => hiddenOf(view)).toEqual([null, "until-found", "until-found"]);
			tabs[1]!.disabled = true;
			await expect.poll(() => hiddenOf(view)).toEqual([null, "", "until-found"]);
		},
	);
});
