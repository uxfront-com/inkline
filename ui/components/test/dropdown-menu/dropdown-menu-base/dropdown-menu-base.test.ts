import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import DropdownMenuBaseCase from "./DropdownMenuBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const trigger = (view: Page) => view.container.querySelector<HTMLElement>("button[popovertarget]")!;
const menu = (view: Page) => view.container.querySelector<HTMLElement>('[role="menu"]')!;
const warned = (pattern: RegExp) =>
	capturedConsole().filter((entry) => pattern.test(entry.message));

describeTargets("dropdown-menu/dropdown-menu-base", () => {
	it("adds no class and no style of its own", async () => {
		const view = await mountScenario(DropdownMenuBaseCase, "default");
		const element = menu(view);
		expect(element.getAttribute("popover")).toBe("auto");
		expect(element.hasAttribute("style")).toBe(false);
		for (const each of [element, ...element.querySelectorAll("*")]) {
			expect(each.getAttribute("class") ?? "").toBe("");
		}
		// The browser hides it, with no stylesheet.
		expect(element.getClientRects()).toHaveLength(0);
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		const view = await mountScenario(DropdownMenuBaseCase, "default");
		await expect.poll(() => trigger(view).getAttribute("aria-expanded")).toBe("false");
		await view.expectParity("default");
		expect(trigger(view).id).toBe("file-actions-trigger");
	});

	it(
		"dropdown-menu/menu-named gives a trigger with no id one from the menu's",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuBaseCase, "default");
			await expect.poll(() => trigger(view).id).toBe("file-actions-trigger");
			expect(menu(view).getAttribute("aria-labelledby")).toBe("file-actions-trigger");
			await userEvent.click(trigger(view));
			await expect.poll(() => menu(view).matches(":popover-open")).toBe(true);
			await expect.poll(() => document.activeElement?.textContent).toContain("Edit");
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => view.emitted("close")).toEqual([["select"]]);
			expect(view.emitted("select")).toEqual([["edit"]]);
		},
	);

	it(
		"dropdown-menu/dev-warnings warns about a menu with no trigger, and an item with no text",
		interactive,
		async () => {
			const trigger = /\[IDropdownMenu\] has no trigger/;
			const text = /\[IDropdownMenu\] has an item with no text/;
			allowConsole(trigger, "The case has no trigger.");
			allowConsole(text, "The case's item has no text.");
			await mount(DropdownMenuBaseCase, { props: { scenario: "alone" } });
			await expect.poll(() => warned(trigger)).toHaveLength(1);
			await expect.poll(() => warned(text)).toHaveLength(1);
		},
	);

	it("dropdown-menu/dev-warnings warns about a trigger with no name", interactive, async () => {
		const unnamed = /\[IDropdownMenu\] has a trigger with no name/;
		allowConsole(unnamed, "The case's trigger has no name.");
		await mount(DropdownMenuBaseCase, { props: { scenario: "unnamed" } });
		await expect.poll(() => warned(unnamed)).toHaveLength(1);
	});
});
