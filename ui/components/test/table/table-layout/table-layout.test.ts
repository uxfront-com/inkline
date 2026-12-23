import { describeTargets, it, mountScenario, mount as mountWith } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { dropMeasured, narrow } from "../narrow";
import TableLayoutCase from "./TableLayoutCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and these are all about them. Spec files share a page, so the
// stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

const SCREEN = { width: 1280, height: 800 };
/** The narrowest screen a page has to fit (WCAG 1.4.10). */
const PHONE = 320;
/** Shorter than this, a header that sticks lets go. */
const SHORT = 400;

/** Resizes the page, and waits until it's laid out at that size. */
async function resize(width: number, height: number = SCREEN.height) {
	await page.viewport(width, height);
	await vi.waitFor(() => {
		if (window.innerWidth !== width || window.innerHeight !== height) {
			throw new Error(`still ${window.innerWidth} by ${window.innerHeight}`);
		}
	});
	await frames();
}
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

beforeAll(() => resize(SCREEN.width));
afterEach(async () => {
	document.documentElement.removeAttribute("dir");
	document.body.removeAttribute("style");
	await resize(SCREEN.width);
});

type Scenario = "wide" | "flex" | "grid" | "sticky";
/** Mounts the case on a page this wide, whose body is as wide as the screen. */
async function mount(scenario: Scenario, width: number, height?: number): Promise<View> {
	document.body.style.width = "auto";
	document.body.style.margin = "0";
	await resize(width, height);
	const view = await mountWith(TableLayoutCase, { props: { scenario } });
	view.container.style.width = `${width}px`;
	await frames();
	return view;
}

const part = (view: View, slot: string) =>
	view.container.querySelector<HTMLElement>(`.table [data-slot="${slot}"]`)!;
const parts = (view: View, slot: string) => [
	...view.container.querySelectorAll<HTMLElement>(`.table [data-slot="${slot}"]`),
];
const regionOf = (view: View) => part(view, "scroll");
/** How far a region is from the start, whatever the direction. */
const scrolled = (region: HTMLElement) => Math.abs(region.scrollLeft);
const reach = (region: HTMLElement) => region.scrollWidth - region.clientWidth;

/** How many pixels across and down a press reaches `control`, on the lines through its middle. */
function hitArea(control: Element): { width: number; height: number } {
	control.scrollIntoView({ block: "center" });
	const { left, top, width, height } = control.getBoundingClientRect();
	const [x, y] = [left + width / 2, top + height / 2];
	const count = (at: (step: number) => Element | null) =>
		Array.from({ length: 121 }, (_, index) => at(index - 60)).filter((element) =>
			control.contains(element),
		).length;
	return {
		width: count((step) => document.elementFromPoint(x + step, y)),
		height: count((step) => document.elementFromPoint(x, y + step)),
	};
}
/** Whether any of a control in the table can be seen, rather than what sticks in front of it. */
function seen(control: Element): boolean {
	const { left, right, top, bottom, width, height } = control.getBoundingClientRect();
	const points = [
		[left + 1, top + 1],
		[right - 1, top + 1],
		[left + 1, bottom - 1],
		[right - 1, bottom - 1],
		[left + width / 2, top + height / 2],
	] as const;
	const cell = control.closest("th, td")!;
	return points.some(([x, y]) => {
		const hit = document.elementFromPoint(x, y);
		return hit !== null && cell.contains(hit);
	});
}

describeTargets("table/table-layout", () => {
	const matches = async (scenario: Scenario) => {
		// A pointer the last case left over a row would tint it.
		await userEvent.hover(document.documentElement, { position: { x: PHONE * 2, y: 1 } });
		const view = await mountScenario(TableLayoutCase, scenario);
		await narrow(view, PHONE);
		await dropMeasured(view);
		await view.expectParity(scenario);
		await expect(view.container).toHaveNoAxeViolations();
	};
	it("renders the same on every target", () => matches("wide"));
	// What sticks is measured by a script, which Astro runs none of. The recipe has a guess there.
	it("renders the same on every target that measures what sticks", interactive, () =>
		matches("sticky"),
	);

	for (const scenario of ["wide", "flex", "grid"] as const) {
		it(`table/fits-screen: at 320px the page never scrolls sideways, and the table does, ${scenario}`, async () => {
			const view = await mount(scenario, PHONE);
			const region = regionOf(view);
			expect(region.getBoundingClientRect().width).toBeLessThanOrEqual(PHONE);
			expect(reach(region)).toBeGreaterThan(PHONE);
			expect(view.container.scrollWidth).toBeLessThanOrEqual(PHONE);
		});
	}

	it("table/cells-wrap: no cell is wider than a 320px screen, one with a long word included", async () => {
		const view = await mount("wide", PHONE);
		for (const cell of view.container.querySelectorAll<HTMLElement>(
			".table :is([data-slot=column], [data-slot=name], [data-slot=cell])",
		)) {
			expect(cell.getBoundingClientRect().width).toBeLessThanOrEqual(PHONE);
			expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth + 1);
		}
	});

	it("table/stays-a-table: rows and cells are laid out as a table at 320px too", async () => {
		const view = await mount("wide", PHONE);
		const row = part(view, "row");
		expect(getComputedStyle(row).display).toBe("table-row");
		const tops = new Set([...row.children].map((cell) => cell.getBoundingClientRect().top));
		expect(tops.size).toBe(1);
	});

	it("table/scrolls-by-keyboard: the arrow keys reach the last column", interactive, async () => {
		const view = await mount("wide", PHONE);
		const region = regionOf(view);
		region.focus();
		expect(document.activeElement).toBe(region);
		await userEvent.keyboard("{ArrowRight}");
		await expect.poll(() => scrolled(region)).toBeGreaterThan(0);
		await vi.waitFor(
			async () => {
				await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
				expect(scrolled(region)).toBeGreaterThanOrEqual(reach(region) - 1);
			},
			{ timeout: 10_000, interval: 20 },
		);
	});

	it(
		"table/no-extra-stop and table/region-named: it's a named region and a tab stop only while it scrolls",
		interactive,
		async () => {
			const view = await mount("wide", PHONE);
			const region = regionOf(view);
			await expect
				.element(view.getByRole("region", { name: "Orders to send this week" }))
				.toBeVisible();
			expect(region.tabIndex).toBe(0);
			await resize(2400);
			view.container.style.width = "2400px";
			await expect.poll(() => region.hasAttribute("tabindex")).toBe(false);
			expect(region.hasAttribute("role")).toBe(false);
			expect(region.hasAttribute("aria-labelledby")).toBe(false);
			view.container.style.width = `${PHONE}px`;
			await expect.poll(() => region.getAttribute("role")).toBe("region");
			expect(region.tabIndex).toBe(0);
		},
	);

	it(
		"table/no-extra-stop: a region people are on stays a tab stop until they leave it",
		interactive,
		async () => {
			const view = await mount("wide", PHONE);
			const region = regionOf(view);
			region.focus();
			await resize(2400);
			view.container.style.width = "2400px";
			await expect.poll(() => reach(region)).toBe(0);
			await frames();
			expect(document.activeElement).toBe(region);
			expect(region.tabIndex).toBe(0);
			await userEvent.tab();
			expect(document.activeElement).not.toBe(region);
			await expect.poll(() => region.hasAttribute("tabindex")).toBe(false);
		},
	);

	for (const direction of ["ltr", "rtl"] as const) {
		it(
			`table/focus-not-hidden: no control is hidden behind what sticks, tabbing either way, ${direction}`,
			interactive,
			async () => {
				document.documentElement.dir = direction;
				const view = await mount("sticky", 480, 600);
				view.container
					.querySelector<HTMLElement>(".table")!
					.style.setProperty("--table--max-height", "18rem");
				const region = regionOf(view);
				await expect.poll(() => region.scrollHeight > region.clientHeight).toBe(true);
				await expect
					.poll(() => region.style.scrollPaddingBlockStart)
					.toBe(`${part(view, "head").offsetHeight}px`);
				const controls = [
					...view.container.querySelectorAll<HTMLElement>("tbody button, tbody input"),
				];
				const hidden: Array<string> = [];
				const walk = async (backwards: boolean) => {
					for (let step = 1; step < controls.length; step++) {
						await userEvent.tab({ shift: backwards });
						const control = document.activeElement!;
						if (!seen(control)) {
							hidden.push(
								`${backwards ? "back" : "on"}: ${control.textContent || control.ariaLabel}`,
							);
						}
					}
				};
				controls[0]!.focus();
				await walk(false);
				expect(document.activeElement).toBe(controls.at(-1));
				await walk(true);
				expect(document.activeElement).toBe(controls[0]);
				expect(hidden).toEqual([]);
			},
		);
	}

	it("the header and the names stay in view as the rows move under them", async () => {
		const view = await mount("sticky", 480, 600);
		view.container
			.querySelector<HTMLElement>(".table")!
			.style.setProperty("--table--max-height", "18rem");
		const region = regionOf(view);
		await frames();
		region.scrollTo(400, 300);
		await frames();
		const edge = region.getBoundingClientRect();
		const column = part(view, "column");
		expect(Math.round(column.getBoundingClientRect().top - edge.top)).toBeLessThanOrEqual(1);
		expect(Math.round(column.getBoundingClientRect().left - edge.left)).toBeLessThanOrEqual(1);
		for (const name of parts(view, "name")) {
			expect(Math.round(name.getBoundingClientRect().left - edge.left)).toBeLessThanOrEqual(1);
		}
		// The caption is still there to read too, however far the table has moved sideways.
		const caption = part(view, "caption").querySelector("span")!.getBoundingClientRect();
		expect(caption.left).toBeGreaterThanOrEqual(edge.left);
	});

	it("table/sticky-short-screens: on a short screen the header lets go, and the table takes its full height", async () => {
		const view = await mount("sticky", 480, SHORT);
		const region = regionOf(view);
		// Even with a height the page has set.
		view.container
			.querySelector<HTMLElement>(".table")!
			.style.setProperty("--table--max-height", "10rem");
		await frames();
		expect(getComputedStyle(region).maxHeight).toBe("none");
		expect(region.scrollHeight - region.clientHeight).toBeLessThanOrEqual(1);
		expect(getComputedStyle(part(view, "column")).insetBlockStart).toBe("auto");
	});

	it("table/numbers-align: a column aligned to the end takes its header along, with figures of equal width", async () => {
		const view = await mount("wide", SCREEN.width);
		const header = parts(view, "column")[6]!;
		const cells = parts(view, "row").map(
			(row) => row.querySelectorAll<HTMLElement>('[data-slot="cell"]')[5]!,
		);
		expect(getComputedStyle(header).textAlign).toBe("end");
		const ends = cells.map((cell) => {
			expect(getComputedStyle(cell).textAlign).toBe("end");
			expect(getComputedStyle(cell).fontVariantNumeric).toBe("tabular-nums");
			const range = document.createRange();
			range.selectNodeContents(cell);
			return Math.round(range.getBoundingClientRect().right);
		});
		const label = header.querySelector('[data-slot="label"]')!.getBoundingClientRect();
		expect(new Set(ends).size).toBe(1);
		expect(Math.abs(label.right - ends[0]!)).toBeLessThanOrEqual(1);
	});

	it("table/target-size: sort buttons and checkboxes are at least 24 by 24 pixels", async () => {
		const view = await mount("wide", PHONE);
		for (const sort of parts(view, "sort")) {
			const { width, height } = sort.getBoundingClientRect();
			expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
		}
		for (const checkbox of view.container.querySelectorAll(".table .checkbox")) {
			// What a press reaches, since the next cell can cover the edge of the hit area.
			const { width, height } = hitArea(checkbox);
			expect(width).toBeGreaterThanOrEqual(24);
			expect(height).toBeGreaterThanOrEqual(24);
		}
	});

	it("table/follows-direction: everything mirrors from right to left, the sticky column too", async () => {
		document.documentElement.dir = "rtl";
		const view = await mount("sticky", 480);
		const region = regionOf(view);
		await frames();
		const edge = region.getBoundingClientRect();
		const checks = part(view, "check").getBoundingClientRect();
		expect(Math.round(edge.right - checks.right)).toBeLessThanOrEqual(1);
		region.scrollTo(-reach(region), 0);
		await frames();
		const name = part(view, "name").getBoundingClientRect();
		expect(Math.round(edge.right - name.right)).toBeLessThanOrEqual(1);
		expect(getComputedStyle(part(view, "name")).borderLeftWidth).toBe("1px");
	});
});
