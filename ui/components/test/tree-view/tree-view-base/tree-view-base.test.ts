import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import TreeViewBaseCase from "./TreeViewBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const tree = (view: Page) => view.container.querySelector<HTMLElement>('[role="tree"]')!;
const row = (view: Page, name: string) =>
	[...tree(view).querySelectorAll<HTMLElement>('[role="treeitem"]')].find(
		(item) => item.getAttribute("aria-label") === name,
	)!;
const slotsOf = (item: Element) =>
	[...item.querySelectorAll<HTMLElement>("[data-slot]")].map((part) => part.dataset.slot);

describeTargets("tree-view/tree-view-base", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["default", "slots", "multiple"]) {
			const view = await mountScenario(TreeViewBaseCase, scenario);
			await view.expectParity(scenario);
			expect(tree(view)).not.toBeNull();
			await view.unmount();
		}
	});

	it("has no classes of its own, and passes axe", async () => {
		const view = await mountScenario(TreeViewBaseCase, "default");
		expect([...tree(view).classList]).toEqual(["mine"]);
		expect(tree(view).querySelectorAll("[class]")).toHaveLength(0);
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("draws an icon's holder only when the slot is filled", async () => {
		const plain = await mountScenario(TreeViewBaseCase, "default");
		expect(slotsOf(row(plain, "Plan.md"))).toEqual(["guide", "spacer", "label"]);
		await plain.unmount();
		const view = await mountScenario(TreeViewBaseCase, "slots");
		expect(slotsOf(row(view, "Plan.md"))).toEqual(["guide", "spacer", "icon", "label"]);
		expect(row(view, "Documents").querySelector("[data-icon]")!.getAttribute("data-icon")).toBe(
			"open",
		);
	});

	it(
		"tree-view/open-close-keys, tree-view/loads-once: opens with the keyboard, and asks for its items",
		interactive,
		async () => {
			const view = await mountScenario(TreeViewBaseCase, "default");
			row(view, "Photos").focus();
			await userEvent.keyboard("{ArrowRight}");
			await expect.poll(() => row(view, "Photos").getAttribute("aria-expanded")).toBe("true");
			await expect.poll(() => view.emitted("load")).toEqual([["photos"]]);
			expect(row(view, "Loading…")).toBeDefined();
			await userEvent.keyboard("{ArrowLeft}");
			await expect.poll(() => row(view, "Photos").getAttribute("aria-expanded")).toBe("false");
		},
	);
});
