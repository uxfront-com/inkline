import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import AvatarGroupBaseCase from "./AvatarGroupBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
// The root, found by its part, since Angular puts it in a host element of its own.
const group = (view: Page) =>
	view.container.querySelector<HTMLElement>(':has(> [data-slot="list"])')!;
const parts = (view: Page, slot: string) => [
	...group(view).querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`),
];

describeTargets("avatar-group/avatar-group-base", () => {
	it("renders the same on every target", async () => {
		const view = await mountScenario(AvatarGroupBaseCase, "bare");
		await view.expectParity("bare");
		expect(parts(view, "item")).toHaveLength(4);
	});

	// The Popover's script adds `aria-expanded` to the count, and Astro runs none.
	it(
		"renders the same with a panel on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of ["default", "popup"]) {
				const view = await mountScenario(AvatarGroupBaseCase, scenario);
				await view.expectParity(scenario);
				expect(parts(view, "item")).toHaveLength(2);
				await view.unmount();
			}
		},
	);

	it("has no classes of its own, and data-size only when size is given", async () => {
		const view = await mountScenario(AvatarGroupBaseCase, "default");
		expect([...group(view).classList]).toEqual(["mine"]);
		expect(group(view).dataset.size).toBe("lg");
		for (const part of group(view).querySelectorAll("[class]")) {
			expect(part.getAttribute("class")).toBe("");
		}
		await view.unmount();
		const bare = await mountScenario(AvatarGroupBaseCase, "bare");
		expect(group(bare).hasAttribute("data-size")).toBe(false);
	});

	it("lists the faces, the count and the hidden names, with a level for each face", async () => {
		const view = await mountScenario(AvatarGroupBaseCase, "default");
		await expect.element(view.getByRole("list", { name: "Team" })).toBeVisible();
		const levels = parts(view, "item").map((item) =>
			item.style.getPropertyValue("--avatar-group--level").trim(),
		);
		expect(levels).toEqual(["2", "1"]);
		await userEvent.click(view.getByRole("button", { name: "+3 more people" }));
		await expect.element(view.getByRole("dialog", { name: "+3 more people" })).toBeVisible();
		expect(parts(view, "row").map((row) => row.textContent.trim())).toEqual([
			"Alan Turing",
			"Mary Jackson",
		]);
		expect(parts(view, "row").map((row) => row.querySelectorAll("a").length)).toEqual([1, 0]);
		expect(parts(view, "rest").map((line) => line.textContent.trim())).toEqual(["and 1 more"]);
	});

	it("passes each person's photo to their avatar", async () => {
		const view = await mountScenario(AvatarGroupBaseCase, "photo");
		const [image] = parts(view, "image");
		expect(image!.getAttribute("src")).toMatch(/^data:image/);
		expect(image!.getAttribute("srcset")).toMatch(/2x$/);
	});

	it("opens a panel of the page's own from the popup slot", async () => {
		const view = await mountScenario(AvatarGroupBaseCase, "popup");
		await userEvent.click(view.getByRole("button", { name: "+3 more people" }));
		await expect.element(view.getByRole("dialog", { name: "Hidden people" })).toBeVisible();
		expect(parts(view, "rows")).toHaveLength(0);
	});
});
