import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import { narrow } from "../../table/narrow";
import EmptyStateCase from "./EmptyStateCase.uf.tsx";

const PHONE = 320;

// The test page loads no styles, and these tests measure the recipe's. Spec files share a page, so
// the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

type Page = Pick<View, "container">;
const emptyStates = (view: Page) => [
	...view.container.querySelectorAll<HTMLElement>(".empty-state"),
];
const emptyState = (view: Page) => emptyStates(view)[0]!;
const slot = (view: Page, name: string) =>
	emptyState(view).querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const middle = (box: DOMRect) => box.left + box.width / 2;

/** Mounts a scenario on a page as wide as a phone's, which the test page's root then fills. */
async function mountOnPhone(scenario: string) {
	await page.viewport(PHONE, 800);
	const view = await mountScenario(EmptyStateCase, scenario);
	// The frame takes a moment to reach its new width.
	await expect.poll(() => window.innerWidth).toBe(PHONE);
	// The root is as wide as its content here, where a page's is as wide as the page.
	view.container.style.width = "auto";
	view.container.style.display = "block";
	return view;
}

describeTargets("empty-state/empty-state", () => {
	it("empty-state/deterministic-dom renders the same on every target", async () => {
		for (const scenario of ["full", "bare", "long", "table"]) {
			const view = await mountScenario(EmptyStateCase, scenario);
			if (scenario === "table") {
				await narrow(view);
			}
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("empty-state/data-attributes shows the size in effect, md by default, and keeps a class of yours", async () => {
		const bare = await mountScenario(EmptyStateCase, "bare");
		expect(emptyState(bare).dataset.size).toBe("md");
		await bare.unmount();
		const full = await mount(EmptyStateCase, { props: { size: "lg" } });
		expect(emptyState(full).dataset.size).toBe("lg");
		expect(emptyState(full).classList.contains("page")).toBe(true);
	});

	it("empty-state/sizes makes the icon and the space around it larger with each size", async () => {
		const looks: Array<{ icon: number; padding: number }> = [];
		for (const size of ["sm", "md", "lg"] as const) {
			const view = await mount(EmptyStateCase, { props: { size } });
			looks.push({
				icon: emptyState(view).querySelector("svg")!.getBoundingClientRect().width,
				padding: Number.parseFloat(getComputedStyle(emptyState(view)).paddingTop),
			});
			await view.unmount();
		}
		expect(looks).toEqual([
			{ icon: 32, padding: 16 },
			{ icon: 48, padding: 32 },
			{ icon: 72, padding: 64 },
		]);
	});

	it("empty-state/picture-optional leaves no gap where a part is left out", async () => {
		const view = await mountScenario(EmptyStateCase, "bare");
		const { height } = slot(view, "heading").getBoundingClientRect();
		const { paddingTop, paddingBottom } = getComputedStyle(emptyState(view));
		expect(emptyState(view).getBoundingClientRect().height).toBeCloseTo(
			height + Number.parseFloat(paddingTop) + Number.parseFloat(paddingBottom),
			1,
		);
	});

	it("empty-state/focus-visible draws a ring around the heading the keyboard brought focus to", async () => {
		const view = await mountScenario(EmptyStateCase, "full");
		const heading = slot(view, "heading");
		expect(getComputedStyle(heading).outlineStyle).toBe("none");
		await userEvent.keyboard("{Shift}");
		heading.focus();
		const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(heading);
		expect([outlineStyle, outlineWidth, outlineOffset]).toEqual(["solid", "2px", "2px"]);
	});

	it("empty-state/fits-screen wraps a 60-character word at 320px, alone and in a Card", async () => {
		const view = await mountOnPhone("long");
		expect(emptyStates(view)).toHaveLength(2);
		expect(emptyStates(view)[1]!.closest(".card")).not.toBeNull();
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(PHONE);
		for (const element of emptyStates(view)) {
			expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(PHONE);
			expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth);
		}
		await view.unmount();
		await page.viewport(1024, 768);
	});

	it("keeps its room in a Table whose parent is as wide as what's in it", async () => {
		const view = await mountScenario(EmptyStateCase, "fitted");
		const region = view.container.querySelector<HTMLElement>('[data-slot="scroll"]')!;
		const heading = slot(view, "heading");
		const range = document.createRange();
		range.selectNodeContents(heading);
		const words = range.getBoundingClientRect();
		const seen = region.getBoundingClientRect();
		// The heading fits on one line, all of it inside the region.
		expect(range.getClientRects()).toHaveLength(1);
		expect(words.width).toBeGreaterThan(50);
		expect(words.left).toBeGreaterThanOrEqual(seen.left);
		expect(words.right).toBeLessThanOrEqual(seen.right);
		expect(region.scrollWidth).toBeLessThanOrEqual(region.clientWidth);
	});

	it("starts inside a Table's region that's narrower than it, on a wide screen", async () => {
		const view = await mountScenario(EmptyStateCase, "table");
		view.container.style.display = "block";
		view.container.style.width = "200px";
		const region = view.container.querySelector<HTMLElement>('[data-slot="scroll"]')!;
		expect(region.clientWidth).toBeLessThanOrEqual(200);
		expect(emptyState(view).getBoundingClientRect().left).toBeGreaterThanOrEqual(
			region.getBoundingClientRect().left,
		);
	});

	it("is centered in the part of a Table people see, however wide the table is", async () => {
		const view = await mountOnPhone("table");
		const region = view.container.querySelector<HTMLElement>('[data-slot="scroll"]')!;
		// The table scrolls sideways in its region, and the page doesn't.
		expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
		const center = middle(region.getBoundingClientRect());
		expect(Math.abs(middle(slot(view, "heading").getBoundingClientRect()) - center)).toBeLessThan(
			1,
		);
		region.scrollLeft = 100;
		expect(Math.abs(middle(slot(view, "heading").getBoundingClientRect()) - center)).toBeLessThan(
			1,
		);
		await view.unmount();
		await page.viewport(1024, 768);
	});
});
