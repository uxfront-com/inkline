import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, beforeEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import PaginationCase from "./PaginationCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles. Spec files share a page, so the stylesheet leaves with the last test.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

// Everything the live region is given, in order. A message leaves the region after 5 seconds, and each
// test starts with none on its way.
const heard: Array<string> = [];
const listener = new MutationObserver((records) => {
	for (const { target, addedNodes } of records) {
		if ((target as Element).matches("[data-inkline-announcer]")) {
			heard.push(...[...addedNodes].map((node) => node.textContent ?? ""));
		}
	}
});
beforeEach(() => {
	heard.length = 0;
	listener.observe(document.body, { childList: true, subtree: true });
});
afterEach(async () => {
	await pause(150);
	listener.disconnect();
});
const pause = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));
/** Long enough for a message that was going to come to have come. */
const SILENCE = 250;

// Notes what the browser would follow: a click on a link that nothing cancelled, as the Link's case does.
const followed: Array<string | null> = [];
function follow(event: MouseEvent) {
	const link = (event.target as Element).closest("a[href]");
	if (link && !event.defaultPrevented) {
		followed.push(link.getAttribute("href"));
		event.preventDefault();
	}
}
const listenLast = () => document.addEventListener("click", follow, { once: true });
beforeEach(() => {
	followed.length = 0;
	window.addEventListener("click", listenLast, { capture: true });
});
afterEach(() => window.removeEventListener("click", listenLast, { capture: true }));

type Page = Pick<View, "container">;
type Kind = "previous" | "next";
const navs = (view: Page) => [...view.container.querySelectorAll<HTMLElement>("nav.pagination")];
const nav = (view: Page) => navs(view)[0]!;
const find = (view: Page, selector: string) => nav(view).querySelector<HTMLElement>(selector)!;
const all = (view: Page, selector: string) => [
	...nav(view).querySelectorAll<HTMLElement>(selector),
];
const end = (view: Page, kind: Kind) => find(view, `[data-kind="${kind}"]`);
const pageControl = (view: Page, page: number) =>
	find(view, `[data-kind="page"][data-page="${page}"]`);
const press = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`#${id}`)!.click();
const textOf = (element: Element) => element.textContent.trim();
const currentOf = (root: Element) =>
	[...root.querySelectorAll("[aria-current]")].map(textOf).join();
/** The row as people see it, without Previous and Next. */
const rowOf = (root: Element) =>
	[...root.querySelectorAll("li")].slice(1, -1).map(textOf).join(" ");
const bound = (view: Page) => Number(view.container.querySelector("output")!.textContent);
const focused = () => document.activeElement as HTMLElement;

/** Waits until `page` is the current one. */
const arrive = (view: Page, page: number) =>
	expect.poll(() => currentOf(nav(view))).toBe(String(page));

describeTargets("pagination/pagination", () => {
	it("renders the same on every target", async () => {
		for (const scenario of [
			"buttons",
			"middle",
			"links",
			"links-last",
			"router",
			"unknown",
			"unbound",
			"words",
			"silent",
			"steady",
			"narrow",
			"looks",
			"bad",
		]) {
			const view = await mountScenario(PaginationCase, scenario);
			await view.expectParity(scenario);
			expect(nav(view)).not.toBeNull();
			await view.unmount();
		}
	});

	it("has no axe violations, as buttons, as links, at an end and in every look", async () => {
		for (const scenario of ["buttons", "links", "links-last", "words", "looks"]) {
			const view = await mountScenario(PaginationCase, scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	// What it is, and what it's called.

	it("pagination/links-navigate: renders links with an href, and buttons without one", async () => {
		const links = await mountScenario(PaginationCase, "links");
		expect(all(links, "button")).toHaveLength(0);
		expect(all(links, "a").map((link) => link.getAttribute("href"))).toEqual([
			null,
			...[1, 2, 3, 4, 5, 10, 2].map((page) => `#orders-${page}`),
		]);
		await links.unmount();
		const buttons = await mountScenario(PaginationCase, "buttons");
		expect(all(buttons, "a")).toHaveLength(0);
		// It never submits a form it's in.
		expect(all(buttons, "button").map((button) => button.getAttribute("type"))).toEqual(
			Array(8).fill("button"),
		);
	});

	it(
		"pagination/links-navigate: a link leaves the page to its address, and lets the click through",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "links");
			await userEvent.click(end(view, "next"));
			await userEvent.click(pageControl(view, 5));
			expect(followed).toEqual(["#orders-2", "#orders-5"]);
			await pause(SILENCE);
			expect([bound(view), currentOf(nav(view))]).toEqual([1, "1"]);
			expect(heard).toEqual([]);
		},
	);

	it("pagination/works-without-scripts: the markup has every page's address", async () => {
		const view = await mountScenario(PaginationCase, "links-last");
		expect(all(view, "a[href]").map((link) => link.getAttribute("href"))).toEqual(
			[9, 1, 6, 7, 8, 9, 10].map((page) => `#orders-${page}`),
		);
	});

	it("pagination/landmark: is a navigation landmark, named Pagination or what you call it", async () => {
		const plain = await mountScenario(PaginationCase, "links");
		await expect
			.element(plain.getByRole("navigation", { name: "Pagination", exact: true }))
			.toBeInTheDocument();
		await plain.unmount();
		const named = await mountScenario(PaginationCase, "buttons");
		await expect
			.element(named.getByRole("navigation", { name: "Orders", exact: true }))
			.toBeInTheDocument();
	});

	it("pagination/list: keeps every control in one list, whose role survives without bullets", async () => {
		const view = await mountScenario(PaginationCase, "middle");
		const list = find(view, "ul");
		expect(all(view, "ul")).toHaveLength(1);
		expect(list.getAttribute("role")).toBe("list");
		expect(getComputedStyle(list).listStyleType).toBe("none");
		// Seven controls are heard, and the two ellipses aren't.
		expect(all(view, "ul > li:not([aria-hidden])")).toHaveLength(7);
		expect(all(view, "[data-page]").every((control) => list.contains(control))).toBe(true);
	});

	for (const [scenario, role] of [
		["buttons", "button"],
		["links", "link"],
	] as const) {
		it(`pagination/page-names: names each ${role} after its page, with the number people see`, async () => {
			const view = await mountScenario(PaginationCase, scenario);
			for (const page of ["1", "2", "10"]) {
				const control = view.getByRole(role, { name: `Page ${page}`, exact: true });
				await expect.element(control).toBeInTheDocument();
				expect(textOf(control.element())).toBe(page);
			}
		});

		it(`pagination/aria-current: marks one page, a ${role} that still works`, async () => {
			const view = await mountScenario(PaginationCase, scenario);
			const marked = all(view, "[aria-current]");
			expect(marked).toHaveLength(1);
			expect(marked[0]!.getAttribute("aria-current")).toBe("page");
			expect(marked[0]!.getAttribute("aria-label")).toBe("Page 1");
			expect(marked[0]!.hasAttribute("aria-disabled")).toBe(false);
			expect(marked[0]!.getAttribute("href")).toBe(role === "link" ? "#orders-1" : null);
		});

		it(`pagination/keyboard: Tab reaches every ${role} in the order they're shown`, async () => {
			const view = await mountScenario(PaginationCase, scenario);
			view.container.querySelector<HTMLElement>("#before")!.focus();
			const reached: Array<string> = [];
			for (let index = 0; index < 9; index++) {
				await userEvent.tab();
				reached.push(textOf(focused()));
			}
			expect(reached).toEqual(["Previous", "1", "2", "3", "4", "5", "10", "Next", "Reset"]);
		});
	}

	it("pagination/visible-words: Previous and Next are named by the words they show", async () => {
		const view = await mountScenario(PaginationCase, "middle");
		for (const [kind, name] of [
			["previous", "Previous"],
			["next", "Next"],
		] as const) {
			expect(textOf(end(view, kind))).toBe(name);
			expect(end(view, kind).hasAttribute("aria-label")).toBe(false);
			await expect.element(view.getByRole("button", { name, exact: true })).toBeVisible();
		}
	});

	it("pagination/decorative-icons: hides the arrows and the ellipses", async () => {
		const view = await mountScenario(PaginationCase, "middle");
		const icons = all(view, "svg");
		expect(icons.map((icon) => icon.getAttribute("aria-hidden"))).toEqual(["true", "true"]);
		const gaps = all(view, '[data-slot="ellipsis"]');
		expect(gaps.map((gap) => gap.closest("li")!.getAttribute("aria-hidden"))).toEqual([
			"true",
			"true",
		]);
	});

	it(
		"pagination/translatable: replaces every word it shows and announces",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "words");
			expect(nav(view).getAttribute("aria-label")).toBe("صفحات الطلبات");
			expect([textOf(end(view, "previous")), textOf(end(view, "next"))]).toEqual([
				"السابق",
				"التالي",
			]);
			expect(pageControl(view, 3).getAttribute("aria-label")).toBe("الصفحة 3");
			await userEvent.click(pageControl(view, 3));
			await expect.poll(() => heard).toEqual(["الصفحة 3 من 10، 3"]);
		},
	);

	// What a press does.

	it("pagination/keyboard: Enter and Space change the page", interactive, async () => {
		const view = await mountScenario(PaginationCase, "buttons");
		end(view, "next").focus();
		await userEvent.keyboard("{Enter}");
		await arrive(view, 2);
		await userEvent.keyboard(" ");
		await arrive(view, 3);
		expect(bound(view)).toBe(3);
	});

	it(
		"pagination/ends-keep-focus: Next keeps its focus to the last page, and Previous to the first",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "buttons");
			for (const [kind, last, step] of [
				["next", 10, 1],
				["previous", 1, -1],
			] as const) {
				const control = end(view, kind);
				control.focus();
				for (let page = bound(view) + step; page !== last + step; page += step) {
					await userEvent.keyboard("{Enter}");
					await arrive(view, page);
					expect(document.activeElement).toBe(control);
					expect(nav(view).contains(document.activeElement)).toBe(true);
				}
				await expect.poll(() => control.getAttribute("aria-disabled")).toBe("true");
				expect((control as HTMLButtonElement).disabled).toBe(false);
				// One more, by key and by mouse, lands on it and does nothing.
				await userEvent.keyboard("{Enter}");
				await userEvent.click(control, { force: true });
				await pause(50);
				expect(bound(view)).toBe(last);
				expect(document.activeElement).toBe(control);
			}
		},
	);

	it(
		"pagination/ends-keep-focus: a link at the end has no address, and is still a link that holds focus",
		interactive,
		async () => {
			const view = await mount(PaginationCase, { props: { scenario: "router", start: 8 } });
			const link = end(view, "next");
			link.focus();
			for (const page of [9, 10]) {
				await userEvent.keyboard("{Enter}");
				await arrive(view, page);
				expect(document.activeElement).toBe(link);
			}
			await expect.poll(() => link.getAttribute("role")).toBe("link");
			expect(link.hasAttribute("href")).toBe(false);
			expect(link.getAttribute("tabindex")).toBe("0");
			await userEvent.keyboard("{Enter}");
			await userEvent.click(link, { force: true });
			expect(document.activeElement).toBe(link);
			expect(view.emitted("routed")).toEqual([["#orders-9"], ["#orders-10"]]);
			// On the way back it's an ordinary link again.
			await userEvent.click(end(view, "previous"));
			await arrive(view, 9);
			await expect.poll(() => link.getAttribute("href")).toBe("#orders-10");
			expect(link.hasAttribute("role") || link.hasAttribute("tabindex")).toBe(false);
		},
	);

	it(
		"pagination/focus-stays: a page that's pressed keeps its focus, wherever the row puts it",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "buttons");
			for (const page of [5, 6, 7, 10, 6, 5, 4, 1]) {
				const button = pageControl(view, page);
				button.focus();
				await userEvent.keyboard("{Enter}");
				await arrive(view, page);
				expect(pageControl(view, page)).toBe(button);
				expect(document.activeElement).toBe(button);
			}
		},
	);

	it(
		"pagination/root-attributes: a listener on the root hears every press, the last one too",
		interactive,
		async () => {
			const view = await mount(PaginationCase, { props: { start: 8 } });
			await userEvent.click(end(view, "next"));
			await arrive(view, 9);
			await userEvent.click(end(view, "next"));
			await arrive(view, 10);
			expect(view.emitted("heard")).toEqual([["next"], ["next"]]);
		},
	);

	// What's announced.

	for (const [scenario, delay] of [
		["buttons", 0],
		["router", 0],
		["router", 300],
	] as const) {
		it(
			`pagination/announces-page: says the page once, with focus elsewhere, ${scenario} after ${delay}ms`,
			interactive,
			async () => {
				const view = await mount(PaginationCase, { props: { scenario, delay } });
				// Safari doesn't focus a button that's clicked, so nothing here has focus.
				focused().blur();
				end(view, "next").click();
				await arrive(view, 2);
				expect(nav(view).contains(document.activeElement)).toBe(false);
				await expect.poll(() => heard).toEqual(["Page 2"]);
				// The current page is where they already are.
				pageControl(view, 2).click();
				await pause(delay + SILENCE);
				expect(heard).toEqual(["Page 2"]);
			},
		);
	}

	it(
		"pagination/announces-page: says nothing when the page changes from outside",
		interactive,
		async () => {
			const view = await mount(PaginationCase, { props: { start: 7 } });
			end(view, "next").focus();
			press(view, "shorter");
			await arrive(view, 3);
			press(view, "reset");
			await arrive(view, 1);
			await pause(SILENCE);
			expect(heard).toEqual([]);
		},
	);

	it(
		"pagination/announces-page: forgets a press once the page goes somewhere else",
		interactive,
		async () => {
			const view = await mount(PaginationCase, { props: { scenario: "router", delay: 300 } });
			end(view, "next").click();
			press(view, "filter");
			await arrive(view, 3);
			await arrive(view, 2);
			await pause(SILENCE);
			expect(heard).toEqual([]);
		},
	);

	it(
		"pagination/announces-page: says each page of two quick presses behind a slow router",
		interactive,
		async () => {
			const view = await mount(PaginationCase, { props: { scenario: "router", delay: 300 } });
			end(view, "next").click();
			await pause(100);
			pageControl(view, 5).click();
			await arrive(view, 5);
			await expect.poll(() => heard).toEqual(["Page 2", "Page 5"]);
		},
	);

	it(
		"pagination/announces-page: a link opened in a new tab asks this page for nothing",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "router");
			for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
				pageControl(view, 3).dispatchEvent(
					new MouseEvent("click", { bubbles: true, cancelable: true, [key]: true }),
				);
			}
			expect(view.emitted("routed")).toEqual([]);
			// A filter then goes to that same page, which nobody asked this tab for.
			press(view, "filter");
			await arrive(view, 3);
			await pause(SILENCE);
			expect(heard).toEqual([]);
			await view.unmount();
			// A button has nothing to open, so it works with any key held.
			const buttons = await mountScenario(PaginationCase, "buttons");
			end(buttons, "next").dispatchEvent(
				new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true }),
			);
			await arrive(buttons, 2);
			await expect.poll(() => heard).toEqual(["Page 2"]);
		},
	);

	it(
		"pagination/announces-page: an empty changedLabel announces nothing",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "silent");
			end(view, "next").click();
			await arrive(view, 2);
			await pause(SILENCE);
			expect(heard).toEqual([]);
		},
	);

	it(
		"pagination/announces-page: has the live region ready before a press",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "links");
			expect(document.querySelector("[data-inkline-announcer]")).toBeNull();
			end(view, "next").focus();
			expect(document.querySelector("[data-inkline-announcer]")).not.toBeNull();
			await view.unmount();
			await expect.poll(() => document.querySelector("[data-inkline-announcer]")).toBeNull();
		},
	);

	// Which pages show. `range.test.ts` has every row.

	it("pagination/unknown-total: goes on while there's a next page", interactive, async () => {
		const view = await mountScenario(PaginationCase, "unknown");
		const rows = [rowOf(nav(view))];
		for (let page = 2; page <= 6; page++) {
			await userEvent.click(end(view, "next"));
			await arrive(view, page);
			rows.push(rowOf(nav(view)));
		}
		expect(rows).toEqual(["1", "1 2", "1 2 3", "1 2 3 4", "1 … 4 5", "1 … 5 6"]);
		await expect.poll(() => end(view, "next").getAttribute("aria-disabled")).toBe("true");
	});

	it("pagination/safe-page: shows a page there is, whatever comes in", async () => {
		const view = await mountScenario(PaginationCase, "bad");
		expect(
			Object.fromEntries(
				navs(view).map((root) => [
					root.getAttribute("aria-label"),
					`${rowOf(root)}, on ${currentOf(root)}`,
				]),
			),
		).toEqual({
			"Past the end": "1 … 6 7 8 9 10, on 10",
			"Before the start": "1 2 3 4 5 … 10, on 1",
			"Not whole": "1 2 3, on 2",
			"Still loading": "1, on 1",
			"Divided by 0": "1, on 1",
			"Not a number": "1 2 3, on 1",
			"No siblings": "1 … 5 … 9, on 5",
			"Part of a sibling": "1 … 5 … 9, on 5",
		});
	});

	it(
		"pagination/controllable: follows the page it's bound to, and keeps its own",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "buttons");
			press(view, "filter");
			await arrive(view, 3);
			await userEvent.click(pageControl(view, 4));
			await expect.poll(() => bound(view)).toBe(4);
			await view.unmount();
			const unbound = await mountScenario(PaginationCase, "unbound");
			await userEvent.click(pageControl(unbound, 3));
			await arrive(unbound, 3);
		},
	);

	// The markup.

	it("pagination/root-attributes: takes a class, an id and other attributes on the root", async () => {
		const view = await mountScenario(PaginationCase, "buttons");
		expect(nav(view).classList).toContain("mine");
		expect([nav(view).id, nav(view).dataset.list]).toEqual(["orders", "orders"]);
	});

	it("pagination/root-attributes: a ref reaches the root", interactive, async () => {
		const view = await mountScenario(PaginationCase, "buttons");
		end(view, "next").focus();
		await expect.poll(() => view.emitted("focused")).toEqual([["orders"]]);
	});

	it("pagination/data-attributes: marks each control and each part, and shows its look", async () => {
		const view = await mountScenario(PaginationCase, "middle");
		expect(nav(view).dataset).toMatchObject({ color: "neutral", variant: "ghost", size: "md" });
		expect(all(view, "[data-page]").map(({ dataset }) => [dataset.kind, dataset.page])).toEqual([
			["previous", "4"],
			["page", "1"],
			["page", "4"],
			["page", "5"],
			["page", "6"],
			["page", "10"],
			["next", "6"],
		]);
		expect(
			["list", "item", "icon", "ellipsis"].map((slot) => all(view, `[data-slot="${slot}"]`).length),
		).toEqual([1, 9, 2, 2]);
	});

	it("pagination/deterministic-dom: renders the same markup for the same props", async () => {
		const outline = (view: Page) =>
			[nav(view), ...all(view, "*")].map((element) => [
				element.localName,
				...[...element.attributes].map(({ name, value }) => `${name}=${value}`),
			]);
		const first = await mountScenario(PaginationCase, "links");
		const markup = outline(first);
		expect(first.container.querySelector("nav [id]")).toBeNull();
		await first.unmount();
		expect(outline(await mountScenario(PaginationCase, "links"))).toEqual(markup);
	});

	// The look.

	it("pagination/current-visible: fills the current page in every color and variant", async () => {
		const view = await mountScenario(PaginationCase, "looks");
		expect(navs(view)).toHaveLength(18);
		for (const root of navs(view)) {
			const [other, current] = [1, 2].map((page) =>
				getComputedStyle(root.querySelector(`[data-kind="page"][data-page="${page}"]`)!),
			);
			const name = root.getAttribute("aria-label")!;
			expect(current!.backgroundColor, name).not.toBe(other!.backgroundColor);
			expect(current!.backgroundColor, name).not.toBe("rgba(0, 0, 0, 0)");
			expect(current!.color, name).not.toBe(other!.color);
		}
	});

	it(
		"pagination/current-visible: keeps the fill under the pointer and in focus",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "looks");
			const root = navs(view)[0]!;
			const current = root.querySelector<HTMLElement>("[aria-current]")!;
			const fill = getComputedStyle(current).backgroundColor;
			await userEvent.hover(current);
			current.focus();
			await pause(200);
			expect(getComputedStyle(current).backgroundColor).toBe(fill);
		},
	);

	it("keeps a disabled control's look and its clicks", interactive, async () => {
		const view = await mountScenario(PaginationCase, "links");
		const previous = end(view, "previous");
		const { backgroundColor, color } = getComputedStyle(previous);
		await userEvent.hover(previous, { force: true });
		await pause(200);
		const style = getComputedStyle(previous);
		expect([style.backgroundColor, style.color]).toEqual([backgroundColor, color]);
		expect([style.cursor, style.pointerEvents]).toEqual(["not-allowed", "auto"]);
	});

	it("keeps a link's own color under the pointer", interactive, async () => {
		const view = await mountScenario(PaginationCase, "links");
		const link = pageControl(view, 3);
		const { color } = getComputedStyle(link);
		await userEvent.hover(link);
		await pause(200);
		expect(getComputedStyle(link).color).toBe(color);
	});

	it(
		"pagination/focus-ring: draws a 2px ring on every control, at an end too",
		interactive,
		async () => {
			const view = await mountScenario(PaginationCase, "links");
			view.container.querySelector<HTMLElement>("#before")!.focus();
			for (let index = 0; index < 8; index++) {
				await userEvent.tab();
				const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(focused());
				expect([outlineStyle, outlineWidth, outlineOffset]).toEqual(["solid", "2px", "2px"]);
			}
		},
	);

	for (const size of ["sm", "md", "lg"] as const) {
		it(
			`pagination/steady-width: Next stays where it is over 20 pages at ${size}`,
			interactive,
			async () => {
				const view = await mount(PaginationCase, { props: { scenario: "steady", size } });
				const left = () => Math.round(end(view, "next").getBoundingClientRect().left * 100) / 100;
				const start = left();
				for (let page = 2; page <= 20; page++) {
					end(view, "next").click();
					await arrive(view, page);
					expect(left(), `page ${page}`).toBe(start);
				}
			},
		);

		it(`pagination/target-size: every control is at least 24 by 24px at ${size}`, async () => {
			const view = await mount(PaginationCase, { props: { scenario: "steady", size } });
			for (const control of all(view, "[data-page]")) {
				const { width, height } = control.getBoundingClientRect();
				expect(Math.min(width, height), textOf(control)).toBeGreaterThanOrEqual(24);
			}
		});
	}

	it("pagination/wraps: wraps at 320px, with nothing dropped and nothing off the side", async () => {
		const view = await mountScenario(PaginationCase, "narrow");
		const room = nav(view).parentElement!.getBoundingClientRect();
		const boxes = all(view, "li").map((item) => item.getBoundingClientRect());
		expect(boxes).toHaveLength(9);
		expect(new Set(boxes.map(({ top }) => Math.round(top))).size).toBeGreaterThan(1);
		for (const box of boxes) {
			expect(box.width).toBeGreaterThan(0);
			expect(box.right).toBeLessThanOrEqual(room.left + 320);
		}
		expect(nav(view).scrollWidth).toBeLessThanOrEqual(320);
	});

	it("pagination/mirrors-in-rtl: starts from the right, with its arrows turned around", async () => {
		const view = await mountScenario(PaginationCase, "words");
		const left = (kind: Kind) => end(view, kind).getBoundingClientRect().left;
		expect(left("previous")).toBeGreaterThan(left("next"));
		expect(all(view, "svg").map((icon) => getComputedStyle(icon).scale)).toEqual(["-1 1", "-1 1"]);
	});
});
