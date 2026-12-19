import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import TagGroupBaseCase from "./TagGroupBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// Each message stays in the page's live region for 5 seconds, so every test starts with it empty.
afterEach(async () => {
	await new Promise((resolve) => setTimeout(resolve, 120));
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

type Page = Pick<View, "container">;
// The root, found by its part, since Angular puts it in a host element of its own.
const group = (view: Page) =>
	view.container.querySelector<HTMLElement>(
		':has(> [data-slot="list"]), :has(> [data-slot="empty"])',
	)!;
const items = (view: Page) => [...group(view).querySelectorAll<HTMLElement>('[data-slot="item"]')];
const heard = () => document.querySelector("[data-inkline-announcer]")?.textContent ?? "";

describeTargets("tag-group/tag-group-base", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["removable", "sized", "empty", "item"]) {
			const view = await mountScenario(TagGroupBaseCase, scenario);
			await view.expectParity(scenario);
			expect(group(view)).not.toBeNull();
			await view.unmount();
		}
	});

	it("has no classes of its own, and data-size only when size is given", async () => {
		const view = await mountScenario(TagGroupBaseCase, "removable");
		expect([...group(view).classList]).toEqual(["mine"]);
		expect(group(view).hasAttribute("data-size")).toBe(false);
		expect(group(view).querySelectorAll("[class]")).toHaveLength(0);
		await view.unmount();
		const sized = await mountScenario(TagGroupBaseCase, "sized");
		expect(group(sized).getAttribute("data-size")).toBe("lg");
	});

	it('"tag-group/uses-tag": each item holds the headless Tag', async () => {
		const view = await mountScenario(TagGroupBaseCase, "removable");
		for (const item of items(view)) {
			expect(item.querySelectorAll('[data-slot="label"]')).toHaveLength(1);
		}
		await expect.element(view.getByRole("list", { name: "Labels" })).toBeVisible();
		await expect.element(view.getByRole("button", { name: "Remove Docs" })).toBeVisible();
	});

	it(
		'"tag-group/focus-after-remove": an item slot\'s button removes its tag, and focus and the announcement follow',
		interactive,
		async () => {
			const view = await mountScenario(TagGroupBaseCase, "item");
			expect(group(view).querySelectorAll(".my-tag")).toHaveLength(2);
			const bug = view.getByRole("button", { name: "Remove Bug" });
			(bug.element() as HTMLElement).focus();
			await userEvent.keyboard("{Enter}");
			expect(view.emitted("remove")).toEqual([["bug"]]);
			await expect.poll(() => items(view)).toHaveLength(1);
			await expect
				.poll(() => document.activeElement?.getAttribute("aria-label"))
				.toBe("Remove Docs");
			await expect.poll(heard).toBe("Bug removed");
		},
	);

	it('"tag-group/deterministic-dom": a tag\'s own disabled takes its remove button away, with leading filled or not', async () => {
		const view = await mount(TagGroupBaseCase, { props: { scenario: "own" } });
		const lists = [...view.container.querySelectorAll<HTMLElement>('[data-slot="list"]')];
		expect(lists).toHaveLength(2);
		for (const list of lists) {
			const [bug, docs] = [...list.querySelectorAll<HTMLElement>('[data-slot="item"]')];
			expect(bug!.querySelector('button[aria-label="Remove Bug"]')).not.toBeNull();
			expect(docs!.querySelector("button")).toBeNull();
			expect(docs!.querySelector("[data-disabled]")).not.toBeNull();
		}
	});

	it('"tag-group/empty-state": with no tags, it says "No tags"', async () => {
		const view = await mountScenario(TagGroupBaseCase, "empty");
		const empty = group(view).querySelector('[data-slot="empty"]')!;
		expect(empty.textContent?.trim()).toBe("No tags");
		expect(empty.getAttribute("tabindex")).toBe("-1");
	});
});
