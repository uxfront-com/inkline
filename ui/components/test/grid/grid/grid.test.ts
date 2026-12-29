import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect, vi } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";

import GridArticle from "../../../src/components/grid/examples/GridArticle.example.uf.tsx";
import GridCards from "../../../src/components/grid/examples/GridCards.example.uf.tsx";
import GridLanguages from "../../../src/components/grid/examples/GridLanguages.example.uf.tsx";
import GridNested from "../../../src/components/grid/examples/GridNested.example.uf.tsx";
import GridSplit from "../../../src/components/grid/examples/GridSplit.example.uf.tsx";
import GridCase from "./GridCase.uf.tsx";

import "./case.css";

const EXAMPLES = { GridCards, GridArticle, GridSplit, GridNested, GridLanguages };
const COLUMNS = ["fit", "2", "3", "4", "aside-start", "aside-end"] as const;
/** The screen's width in every test, so only the box around a layout changes. */
const SCREEN = 1280;
/** WCAG's narrow screen: 1280px at 400% zoom. */
const NARROW = 320;
/** Two edges that share a pixel still touch, and don't overlap. */
const PIXEL = 1;

// The test page loads no styles. Spec files share a page, so what this one sets leaves with it.
let sheet: Element | null = null;
const { innerWidth, innerHeight } = window;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
	await page.viewport(SCREEN, 800);
	await vi.waitFor(() => expect(window.innerWidth).toBe(SCREEN));
});
afterEach(() => {
	document.documentElement.style.fontSize = "";
});
afterAll(async () => {
	sheet?.remove();
	await page.viewport(innerWidth, innerHeight);
});

/** Chrome's own protocol shows the page as it prints, which the types here name no method of. */
interface MediaProtocol {
	send(method: "Emulation.setEmulatedMedia", params: { media: string }): Promise<void>;
}

type Page = Pick<View, "container">;

/** Gives the view a box this wide, since the test page is only as wide as its content. */
function widen(view: Page, width: number) {
	view.container.style.display = "block";
	view.container.style.width = `${width}px`;
}
const find = (view: Page, selector: string) => view.container.querySelector<HTMLElement>(selector)!;

/** A grid's items. Angular puts an element with no box of its own around a component. */
const itemsOf = (grid: Element): Array<Element> =>
	[...grid.children].flatMap((child) =>
		getComputedStyle(child).display === "contents" ? itemsOf(child) : [child],
	);
/** How many items share the first row. */
function columnsOf(grid: Element) {
	const tops = itemsOf(grid).map((item) => Math.round(item.getBoundingClientRect().top));
	return tops.filter((top) => top === tops[0]).length;
}
const layoutsOf = (view: Page) => [
	...view.container.querySelectorAll(".layout-grid, .layout-container"),
];

/** Every line of text, and the element it's in. */
function linesOf(root: Element) {
	const lines: Array<{ parent: Element; rect: DOMRect }> = [];
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	while (walker.nextNode()) {
		const range = document.createRange();
		range.selectNodeContents(walker.currentNode);
		for (const rect of range.getClientRects()) {
			lines.push({ parent: walker.currentNode.parentElement!, rect });
		}
	}
	return lines;
}
/** What runs out of `box` on either side, but what a region of its own scrolls. */
function runsOut(box: Element) {
	const { left, right } = box.getBoundingClientRect();
	const scrolls = (element: Element) => element.closest(".case-code") !== null;
	const parts = [
		...[...box.querySelectorAll("*")]
			.filter((element) => !scrolls(element.parentElement!))
			.map((element) => ({ parent: element, rect: element.getBoundingClientRect() })),
		...linesOf(box).filter(({ parent }) => !scrolls(parent)),
	];
	return parts
		.filter(({ rect }) => rect.left < left - PIXEL || rect.right > right + PIXEL)
		.map(({ parent }) => parent.outerHTML.slice(0, 80));
}

/** Whether `next` comes after `item` on screen: below it, or further along its row. */
function comesAfter(item: Element, next: Element) {
	const [from, to] = [item.getBoundingClientRect(), next.getBoundingClientRect()];
	const reversed = getComputedStyle(item.parentElement!).direction === "rtl";
	return (
		to.top >= from.bottom - PIXEL ||
		(to.bottom > from.top &&
			(reversed ? to.right <= from.left + PIXEL : to.left >= from.right - PIXEL))
	);
}
/** The two boxes, side by side in one parent, that hold `item` and `next`. */
function apart(item: Element, next: Element): [Element, Element] {
	let from = item;
	while (!from.parentElement!.contains(next)) {
		from = from.parentElement!;
	}
	const to = [...from.parentElement!.children].find((child) => child.contains(next))!;
	return [from, to];
}

describeTargets("grid/grid", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["recipe", "long", "nested"]) {
			const view = await mountScenario(GridCase, scenario);
			widen(view, 1000);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("layout/reading-width keeps the lines of every example to 80 characters", async () => {
		for (const [name, example] of Object.entries(EXAMPLES)) {
			const view = await mount(example);
			widen(view, SCREEN);
			const longest = [...view.container.querySelectorAll("p")].map((paragraph) => {
				const lengths: Record<number, number> = {};
				for (const text of paragraph.childNodes) {
					for (let index = 0; index < (text.nodeValue ?? "").length; index++) {
						const range = document.createRange();
						range.setStart(text, index);
						range.setEnd(text, index + 1);
						const top = Math.round(range.getBoundingClientRect().top);
						lengths[top] = (lengths[top] ?? 0) + 1;
					}
				}
				return Math.max(0, ...Object.values(lengths));
			});
			expect(Math.max(0, ...longest), name).toBeLessThanOrEqual(80);
			await view.unmount();
		}
	});

	it("layout/reading-width keeps a short article's width in a flex column", async () => {
		const wide = await mountScenario(GridCase, "recipe");
		widen(wide, 1000);
		const { width } = find(wide, "#article").getBoundingClientRect();
		await wide.unmount();
		const view = await mount(GridCase, { props: { scenario: "column" } });
		widen(view, 1000);
		expect(find(view, "#short").getBoundingClientRect().width).toBeCloseTo(width, 0);
	});

	it("layout/reflow fits every example in 320px", async () => {
		for (const [name, example] of Object.entries(EXAMPLES)) {
			const view = await mount(example);
			widen(view, NARROW);
			expect(runsOut(view.container), name).toEqual([]);
			expect(view.container.scrollWidth, name).toBe(NARROW);
			await view.unmount();
		}
	});

	it("layout/larger-text cuts off and overlaps nothing at 200%, in every example", async () => {
		document.documentElement.style.fontSize = "200%";
		for (const [name, example] of Object.entries(EXAMPLES)) {
			const view = await mount(example);
			for (const width of [1000, NARROW]) {
				widen(view, width);
				expect(runsOut(view.container), `${name} at ${width}px`).toEqual([]);
				const overlaps = layoutsOf(view).flatMap((layout) => {
					const items = itemsOf(layout);
					return items.filter((item, index) =>
						items.slice(index + 1).some((next) => !comesAfter(item, next)),
					);
				});
				expect(overlaps, `${name} at ${width}px`).toEqual([]);
				const cutOff = [...view.container.querySelectorAll<HTMLElement>("*")].filter(
					(element) =>
						getComputedStyle(element).overflow !== "visible" &&
						element.clientHeight > PIXEL &&
						(element.scrollHeight > element.clientHeight + PIXEL ||
							element.scrollWidth > element.clientWidth + PIXEL),
				);
				expect(cutOff, `${name} at ${width}px`).toEqual([]);
			}
			await view.unmount();
		}
	});

	it("layout/relative-widths gives larger text fewer columns", async () => {
		const view = await mountScenario(GridCase, "recipe");
		widen(view, 1000);
		expect(columnsOf(find(view, "#cards"))).toBe(3);
		document.documentElement.style.fontSize = "200%";
		expect(columnsOf(find(view, "#cards"))).toBe(1);
	});

	it("layout/long-content keeps a long word, wide pictures and code in their columns, for each value of columns", async () => {
		for (const columns of COLUMNS) {
			const view = await mount(GridCase, { props: { scenario: "long", columns } });
			const grid = find(view, "#long");
			for (const width of [NARROW, 700, 1200]) {
				widen(view, width);
				const which = `${columns} at ${width}px`;
				expect(runsOut(view.container), which).toEqual([]);
				expect(view.container.scrollWidth, which).toBe(width);
				const [first, second] = itemsOf(grid) as [Element, Element];
				expect(runsOut(first), which).toEqual([]);
				expect(comesAfter(first, second), which).toBe(true);
				if (columns.startsWith("aside")) {
					expect(columnsOf(grid), which).toBe(width === NARROW ? 1 : 2);
				} else {
					const tracks = getComputedStyle(grid).gridTemplateColumns.split(" ").map(parseFloat);
					expect(Math.max(...tracks) - Math.min(...tracks), which).toBeLessThan(PIXEL);
				}
			}
			await view.unmount();
		}
	});

	it("layout/long-content wraps a long word in an article, a card and a split", async () => {
		const view = await mountScenario(GridCase, "recipe");
		widen(view, NARROW);
		expect(runsOut(view.container)).toEqual([]);
		expect(view.container.scrollWidth).toBe(NARROW);
	});

	it("layout/long-content keeps a Container with code inside a column that would grow", async () => {
		const view = await mount(GridCase, { props: { scenario: "track" } });
		widen(view, NARROW);
		expect(runsOut(view.container)).toEqual([]);
		expect(view.container.scrollWidth).toBe(NARROW);
	});

	it("layout/columns-follow-room gives one grid 3, 2 and 1 columns in three boxes, on one screen", async () => {
		const view = await mountScenario(GridCase, "recipe");
		const got = [1000, 600, NARROW].map((width) => {
			widen(view, width);
			return [columnsOf(find(view, "#cards")), columnsOf(find(view, "#split"))];
		});
		expect(window.innerWidth).toBe(SCREEN);
		expect(got).toEqual([
			[3, 2],
			[2, 1],
			[1, 1],
		]);
	});

	it("columns stops at its limit in a wide box, and gives fewer in a narrow one", async () => {
		for (const limit of [2, 3, 4]) {
			const view = await mount(GridCase, {
				props: { scenario: "long", columns: `${limit}` as "2" | "3" | "4" },
			});
			const tracks = (width: number) => {
				widen(view, width);
				return getComputedStyle(find(view, "#long")).gridTemplateColumns.split(" ").length;
			};
			// Widths that don't divide evenly, where a rounding error would lose a column.
			const wide = [1101, 1103, 1111, 1127, 1151, 1199, 1250];
			expect(wide.map(tracks)).toEqual(wide.map(() => limit));
			expect(tracks(NARROW)).toBe(1);
			await view.unmount();
		}
	});

	it("aside-start puts the narrower box first, and aside-end last", async () => {
		for (const [columns, wider] of [
			["aside-start", 1],
			["aside-end", 0],
		] as const) {
			const view = await mount(GridCase, { props: { scenario: "long", columns } });
			widen(view, 1000);
			const widths = itemsOf(find(view, "#long")).map((item) => item.getBoundingClientRect().width);
			expect(widths, columns).toHaveLength(2);
			expect(widths[wider], columns).toBeGreaterThan(widths[1 - wider]! * 2);
			await view.unmount();
		}
	});

	it("layout/source-order moves focus in the order on screen, left to right and right to left", async () => {
		for (const [name, example] of Object.entries(EXAMPLES)) {
			for (const direction of ["ltr", "rtl"]) {
				const view = await mount(example);
				view.container.dir = direction;
				widen(view, 1000);
				const links = [...view.container.querySelectorAll("a[href]")];
				const visited: Array<Element> = [];
				// From the start of the view, whatever had focus before it.
				view.container.tabIndex = -1;
				view.container.focus();
				for (const _ of links) {
					await userEvent.tab();
					visited.push(document.activeElement!);
				}
				expect(visited, `${name}, ${direction}`).toEqual(links);
				const jumps = visited
					.slice(1)
					.filter((link, index) => !comesAfter(...apart(visited[index]!, link)));
				expect(jumps, `${name}, ${direction}`).toEqual([]);
				await view.unmount();
			}
		}
	});

	it("layout/list-of-things keeps each list a list, with its items", async () => {
		const view = await mount(GridCards);
		await expect.element(view.getByRole("list")).toBeVisible();
		expect(view.getByRole("listitem").all()).toHaveLength(6);
		await view.unmount();
		for (const [name, example] of Object.entries(EXAMPLES)) {
			const each = await mount(example);
			expect(each.container.querySelectorAll('ul:not([role="list"])'), name).toHaveLength(0);
			await each.unmount();
		}
	});

	it("layout/no-grid-role gives no example the role of a grid or a table, and axe finds nothing", async () => {
		for (const [name, example] of Object.entries(EXAMPLES)) {
			const view = await mount(example);
			widen(view, 1000);
			expect(
				view.container.querySelectorAll('[role="grid"], [role="table"], table'),
				name,
			).toHaveLength(0);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("layout/gaps widens the space from none to lg", async () => {
		const gaps: Array<number> = [];
		for (const gap of ["none", "sm", "md", "lg"] as const) {
			const view = await mount(GridCase, { props: { gap } });
			widen(view, 1000);
			const [first, second] = itemsOf(find(view, "#cards")) as [Element, Element];
			gaps.push(
				Math.round(second.getBoundingClientRect().left - first.getBoundingClientRect().right),
			);
			await view.unmount();
		}
		expect(gaps).toEqual([0, 12, 16, 24]);
	});

	it("layout/nesting counts the inner grid's columns from its own room, with its own gap", async () => {
		const view = await mountScenario(GridCase, "nested");
		widen(view, 800);
		expect(columnsOf(find(view, "#outer"))).toBe(2);
		expect(columnsOf(find(view, "#inner"))).toBe(1);
		expect(getComputedStyle(find(view, "#outer")).columnGap).toBe("24px");
		expect(getComputedStyle(find(view, "#inner")).columnGap).toBe("16px");
	});

	it("layout/mirrors-in-rtl puts the first item on the right", async () => {
		const view = await mountScenario(GridCase, "recipe");
		view.container.dir = "rtl";
		widen(view, 1000);
		const lefts = itemsOf(find(view, "#cards"))
			.slice(0, 3)
			.map((item) => item.getBoundingClientRect().left);
		expect(lefts).toEqual([...lefts].sort((a, b) => b - a));
		const [main, aside] = itemsOf(find(view, "#split")) as [Element, Element];
		expect(main.getBoundingClientRect().left).toBeGreaterThan(aside.getBoundingClientRect().left);
	});

	it("layout/print keeps an item on one page, and lets a main column split", async () => {
		const view = await mountScenario(GridCase, "recipe");
		const media = (value: string) =>
			(cdp() as MediaProtocol).send("Emulation.setEmulatedMedia", { media: value });
		const breaks = (selector: string) =>
			itemsOf(find(view, selector)).map((item) => getComputedStyle(item).breakInside);
		await media("print");
		try {
			await expect.poll(() => matchMedia("print").matches).toBe(true);
			expect(breaks("#cards")).toEqual(["avoid", "avoid", "avoid", "avoid"]);
			expect(breaks("#split")).toEqual(["auto", "auto"]);
		} finally {
			await media("");
		}
	});
});
