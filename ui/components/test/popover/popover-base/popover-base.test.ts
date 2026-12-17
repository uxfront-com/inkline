import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import PopoverBaseCase from "./PopoverBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const trigger = (view: Page) => view.container.querySelector<HTMLElement>("#trigger")!;
const panel = (view: Page) => view.container.querySelector<HTMLElement>('[role="dialog"]')!;
const part = (view: Page, name: string) =>
	panel(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);

/** Opens the popover, and waits until it's placed. */
async function open(view: Page) {
	await userEvent.click(trigger(view));
	await expect.poll(() => panel(view).getAttribute("data-state")).toBe("open");
	await expect.poll(() => panel(view).hasAttribute("data-side")).toBe(true);
}

/** How far the popover is from its trigger, on the side it opened on. */
function gap(view: Page) {
	const from = trigger(view).getBoundingClientRect();
	const to = panel(view).getBoundingClientRect();
	return Math.max(
		from.top - to.bottom,
		to.top - from.bottom,
		from.left - to.right,
		to.left - from.right,
	);
}

describeTargets("popover/popover-base", () => {
	it("adds no class and no style of its own", async () => {
		const view = await mountScenario(PopoverBaseCase, "default");
		const element = panel(view);
		expect(element.localName).toBe("div");
		expect(element.getAttribute("popover")).toBe("auto");
		expect(element.getAttribute("data-state")).toBe("closed");
		expect(element.hasAttribute("style")).toBe(false);
		for (const each of [element, ...element.querySelectorAll("[data-slot]")]) {
			expect(each.getAttribute("class") ?? "").toBe("");
		}
		expect(part(view, "close")?.getAttribute("popovertargetaction")).toBe("hide");
		// The browser hides it, with no stylesheet.
		expect(element.getClientRects()).toHaveLength(0);
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["default", "plain", "parts"]) {
			const view = await mountScenario(PopoverBaseCase, scenario);
			await expect.poll(() => trigger(view).getAttribute("aria-expanded")).toBe("false");
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	it("renders no arrow without one, and your close label", async () => {
		const view = await mountScenario(PopoverBaseCase, "plain");
		expect(part(view, "arrow")).toBeNull();
		expect(part(view, "close")?.textContent).toBe("Done");
	});

	it("takes a header, a body and an arrow of yours", interactive, async () => {
		const view = await mountScenario(PopoverBaseCase, "parts");
		expect(panel(view).querySelectorAll("[data-slot]")).toHaveLength(4);
		await open(view);
		await expect.element(view.getByRole("dialog", { name: "All filters" })).toBeVisible();
		await expect.poll(() => document.activeElement?.id).toBe("first");
		// Your close button needs no `popovertarget`.
		await userEvent.click(part(view, "close")!);
		await expect.poll(() => view.emitted("close")).toEqual([["close-button"]]);
		expect(document.activeElement).toBe(trigger(view));
	});

	it("opens 8px from its trigger on every side, with no CSS", interactive, async () => {
		for (const placement of ["top", "bottom", "start", "end"] as const) {
			const view = await mount(PopoverBaseCase, { props: { placement } });
			await open(view);
			expect(gap(view)).toBeCloseTo(8, 0);
			await view.unmount();
		}
	});

	it("takes the gap from the margin your CSS gives it", interactive, async () => {
		const style = document.createElement("style");
		style.textContent = ".mine { margin: 24px }";
		document.head.append(style);
		try {
			const view = await mountScenario(PopoverBaseCase, "parts");
			await open(view);
			expect(gap(view)).toBeCloseTo(24, 0);
			// And again, after the margin it cleared.
			await userEvent.keyboard("{Escape}");
			await open(view);
			expect(gap(view)).toBeCloseTo(24, 0);
		} finally {
			style.remove();
		}
	});
});
