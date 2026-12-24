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

import ContextMenuBaseCase from "./ContextMenuBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const menuOf = (view: Page) => view.container.querySelector<HTMLElement>('[role="menu"]')!;
const thing = (view: Page) => view.container.querySelector<HTMLElement>("#report")!;
const warned = (pattern: RegExp) =>
	capturedConsole().filter((entry) => pattern.test(entry.message));

describeTargets("context-menu/context-menu-base", () => {
	it("adds no class and no style of its own, and the browser hides it", async () => {
		const view = await mountScenario(ContextMenuBaseCase, "default");
		const menu = menuOf(view);
		expect(menu.getAttribute("popover")).toBe("manual");
		expect(menu.hasAttribute("style")).toBe(false);
		for (const each of [menu, ...menu.querySelectorAll("*")]) {
			expect(each.getAttribute("class") ?? "").toBe("");
		}
		expect(menu.getClientRects()).toHaveLength(0);
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		const view = await mountScenario(ContextMenuBaseCase, "default");
		expect(menuOf(view).dataset.state).toBe("closed");
		await view.expectParity("default");
	});

	it("opens at the pointer and runs an item with no recipe", interactive, async () => {
		const view = await mountScenario(ContextMenuBaseCase, "default");
		let at = { x: 0, y: 0 };
		thing(view).addEventListener("contextmenu", ({ clientX: x, clientY: y }) => (at = { x, y }));
		await userEvent.click(thing(view), { button: "right" });
		const menu = menuOf(view);
		await expect.poll(() => menu.dataset.state).toBe("open");
		await expect.poll(() => menu.getBoundingClientRect().left).toBeCloseTo(at.x, 0);
		expect(menu.getBoundingClientRect().top).toBeCloseTo(at.y, 0);
		expect(document.activeElement?.textContent).toContain("Open");
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => view.emitted("close")).toEqual([["select"]]);
		expect(view.emitted("open")).toEqual([["report"]]);
		expect(view.emitted("select")).toEqual([[]]);
	});

	it(
		"context-menu/dev-warnings warns about an area that isn't there, and an item with no text",
		interactive,
		async () => {
			const area = /\[IContextMenu\] has no area: no element has the id "files"/;
			const text = /\[IContextMenu\] has an item with no text/;
			allowConsole(area, "The case has no area.");
			allowConsole(text, "The case's item has no text.");
			await mount(ContextMenuBaseCase, { props: { scenario: "alone" } });
			await expect.poll(() => warned(area)).toHaveLength(1);
			await expect.poll(() => warned(text)).toHaveLength(1);
		},
	);
});
