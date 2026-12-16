import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import TooltipBaseCase from "./TooltipBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const tip = (view: Pick<View, "container">) =>
	view.container.querySelector<HTMLElement>('[id="archive-tooltip"]')!;
const arrow = (view: Pick<View, "container">) =>
	tip(view).querySelector<HTMLElement>('[data-slot="arrow"]');

/** Opens the tooltip, and waits until it's placed. */
async function open(view: Pick<View, "container">) {
	view.container.querySelector("button")!.focus();
	await expect.poll(() => tip(view).getAttribute("data-state")).toBe("open");
	await expect.poll(() => tip(view).hasAttribute("data-side")).toBe(true);
}

/** How far the tooltip is from its trigger, on the side it opened on. */
function gap(view: Pick<View, "container">) {
	const from = view.container.querySelector("button")!.getBoundingClientRect();
	const to = tip(view).getBoundingClientRect();
	return Math.max(
		from.top - to.bottom,
		to.top - from.bottom,
		from.left - to.right,
		to.left - from.right,
	);
}

describeTargets("tooltip/tooltip-base", () => {
	it("adds no class and no style of its own", async () => {
		const view = await mountScenario(TooltipBaseCase, "default");
		const element = tip(view);
		expect(element.localName).toBe("span");
		expect(element.getAttribute("role")).toBe("tooltip");
		expect(element.getAttribute("data-state")).toBe("closed");
		expect(element.className).toBe("");
		expect(element.hasAttribute("style")).toBe(false);
		expect(arrow(view)?.localName).toBe("span");
		expect(arrow(view)?.getAttribute("aria-hidden")).toBe("true");
		expect(arrow(view)?.className).toBe("");
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["default", "label", "plain", "pointer"]) {
			const view = await mountScenario(TooltipBaseCase, scenario);
			await expect.poll(() => tip(view).getAttribute("popover")).toBe("manual");
			await view.expectParity(scenario);
			// The browser hides it, with no stylesheet.
			expect(tip(view).getClientRects()).toHaveLength(0);
			await view.unmount();
		}
	});

	it("renders no arrow without one, and yours from the pointer slot", async () => {
		const plain = await mountScenario(TooltipBaseCase, "plain");
		expect(arrow(plain)).toBeNull();
		await plain.unmount();
		const view = await mountScenario(TooltipBaseCase, "pointer");
		expect(tip(view).querySelectorAll('[data-slot="arrow"]')).toHaveLength(1);
		expect(arrow(view)?.localName).toBe("i");
		expect(arrow(view)?.className).toBe("mine-arrow");
	});

	it("opens 8px from its trigger on every side, with no CSS", interactive, async () => {
		for (const placement of ["top", "bottom", "start", "end"] as const) {
			const view = await mount(TooltipBaseCase, { props: { placement } });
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
			const view = await mountScenario(TooltipBaseCase, "pointer");
			await open(view);
			expect(gap(view)).toBeCloseTo(24, 0);
		} finally {
			style.remove();
		}
	});

	it("opens at once with no delay", interactive, async () => {
		const view = await mountScenario(TooltipBaseCase, "label");
		const opened = new Promise((resolve) => {
			const start = performance.now();
			tip(view).addEventListener("beforetoggle", () => resolve(performance.now() - start), {
				once: true,
			});
		});
		view.container.querySelector("button")!.dispatchEvent(new PointerEvent("pointerenter"));
		expect(await opened).toBeLessThan(100);
	});
});
