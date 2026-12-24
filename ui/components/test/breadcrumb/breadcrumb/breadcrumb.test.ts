import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import BreadcrumbCase from "./BreadcrumbCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe lays the trail out. Spec files share a page, so the
// stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

/** Runs `check` with one recipe's rules last, then the other's, since an app can load them either way. */
async function inBothOrders(check: (last: string) => void | Promise<void>) {
	const rules = [...(sheet as HTMLStyleElement).sheet!.cssRules].map((rule) => rule.cssText);
	for (const last of [".link", ".breadcrumb"]) {
		const copy = document.createElement("style");
		copy.textContent = rules
			.filter((rule) =>
				rule
					.split("{")[0]!
					.replace(/^:where\(/, "")
					.startsWith(last),
			)
			.join("\n");
		expect(copy.textContent, last).toContain(last);
		document.head.append(copy);
		try {
			await check(last);
		} finally {
			copy.remove();
		}
	}
}

type Page = Pick<View, "container">;
const nav = (view: Page) => view.container.querySelector<HTMLElement>("nav.breadcrumb")!;
const list = (view: Page) => nav(view).querySelector<HTMLElement>(':scope > [data-slot="list"]')!;
/** The steps outside the "…" button, or every step without one. */
const shown = (view: Page) =>
	links(view)
		.filter((link) => !link.closest("details"))
		.map((link) => link.textContent?.trim());
const links = (view: Page) => [...nav(view).querySelectorAll<HTMLAnchorElement>("a")];
const names = (view: Page) => links(view).map((link) => link.textContent?.trim());
const details = (view: Page) => nav(view).querySelector<HTMLDetailsElement>("details")!;
const button = (view: Page) => nav(view).querySelector<HTMLElement>("summary")!;
const separators = (view: Page) => [
	...nav(view).querySelectorAll<HTMLElement>('[data-slot="separator"]'),
];
const current = (view: Page) => links(view).filter((link) => link.hasAttribute("aria-current"));
const before = (view: Page) => view.container.querySelector<HTMLElement>("#before")!;
const top = (element: Element) => Math.round(element.getBoundingClientRect().top);
const all = ["Home", "Electronics", "Audio", "Headphones", "Studio One"];

describeTargets("breadcrumb/breadcrumb", () => {
	it("renders the same on every target", async () => {
		for (const scenario of [
			"plain",
			"collapsed",
			"translated",
			"single",
			"attributes",
			"separator",
			"router",
		]) {
			const view = await mountScenario(BreadcrumbCase, scenario);
			await view.expectParity(scenario);
			expect(nav(view)).not.toBeNull();
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it('"breadcrumb/named-landmark": the root is a nav named Breadcrumb, or in your own words', async () => {
		const view = await mountScenario(BreadcrumbCase, "plain");
		expect(nav(view).getAttribute("aria-label")).toBe("Breadcrumb");
		await expect.element(view.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
		await view.unmount();
		const translated = await mountScenario(BreadcrumbCase, "translated");
		await expect.element(translated.getByRole("navigation", { name: "Brotkrümel" })).toBeVisible();
		await translated.unmount();
		const labelled = await mountScenario(BreadcrumbCase, "attributes");
		await expect.element(labelled.getByRole("navigation", { name: "You are here" })).toBeVisible();
	});

	it('"breadcrumb/ordered-list": the steps are an ordered list that Safari keeps as one, collapsed or not', async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		const lists = [...nav(view).querySelectorAll('[data-slot="list"]')];
		expect(lists).toHaveLength(2);
		for (const element of lists) {
			expect(element.localName).toBe("ol");
			expect(element.getAttribute("role")).toBe("list");
			expect([...element.children].map((child) => child.localName)).not.toContain("a");
		}
		expect(list(view).children).toHaveLength(4);
	});

	it('"breadcrumb/steps-are-links": every step is the Link, with its href', async () => {
		for (const scenario of ["plain", "collapsed"]) {
			const view = await mountScenario(BreadcrumbCase, scenario);
			expect(names(view)).toEqual(all);
			expect(links(view).map((link) => link.getAttribute("href"))).toEqual([
				"#home",
				"#electronics",
				"#audio",
				"#headphones",
				"#studio-one",
			]);
			for (const link of links(view)) {
				expect(link.classList.contains("link")).toBe(true);
				expect(link.getAttribute("data-variant")).toBe("standalone");
			}
			await view.unmount();
		}
	});

	it('"breadcrumb/current-page": the last step alone is the current page, and keeps its href', async () => {
		for (const [scenario, href] of [
			["plain", "#studio-one"],
			["collapsed", "#studio-one"],
			["single", "#home"],
		] as const) {
			const view = await mountScenario(BreadcrumbCase, scenario);
			expect(current(view)).toEqual([links(view).at(-1)]);
			expect(current(view)[0]!.getAttribute("aria-current")).toBe("page");
			expect(current(view)[0]!.getAttribute("href")).toBe(href);
			await view.unmount();
		}
	});

	it('"breadcrumb/silent-separators": a hidden separator comes before every step but the first', async () => {
		for (const [scenario, count] of [
			["plain", 4],
			["collapsed", 5],
			["single", 0],
		] as const) {
			const view = await mountScenario(BreadcrumbCase, scenario);
			expect(separators(view)).toHaveLength(count);
			const items = [...nav(view).querySelectorAll('[data-slot="item"]')];
			for (const [index, item] of items.entries()) {
				const first = item.firstElementChild!;
				expect(first.getAttribute("data-slot") === "separator").toBe(index > 0);
			}
			for (const separator of separators(view)) {
				expect(separator.getAttribute("aria-hidden")).toBe("true");
				expect(separator.querySelector("svg")).not.toBeNull();
			}
			await view.unmount();
		}
	});

	it('"breadcrumb/silent-separators": the separator slot takes the place of every chevron, still hidden', async () => {
		const view = await mountScenario(BreadcrumbCase, "separator");
		expect(separators(view).map((separator) => separator.textContent?.trim())).toEqual(
			Array.from({ length: 5 }, () => "/"),
		);
		expect(nav(view).querySelector("svg")).toBeNull();
		for (const separator of separators(view)) {
			expect(separator.getAttribute("aria-hidden")).toBe("true");
		}
	});

	it('"breadcrumb/collapsed-steps": they are behind a native button with a name, closed at first', async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		expect(details(view).open).toBe(false);
		expect(button(view).parentElement).toBe(details(view));
		expect(button(view).textContent?.trim()).toBe("…");
		expect(button(view).getAttribute("aria-label")).toBe("More pages");
		expect(view.getByRole("link").elements()).toHaveLength(3);
		await view.unmount();
		const translated = await mountScenario(BreadcrumbCase, "translated");
		expect(button(translated).getAttribute("aria-label")).toBe("Weitere Seiten");
	});

	// Not marked interactive, so it runs on Astro too, which has no script in the page.
	it('"breadcrumb/collapsed-steps": a click, Enter and Space open and close them, with no script', async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		await userEvent.click(button(view));
		await expect.poll(() => details(view).open).toBe(true);
		expect(view.getByRole("link").elements()).toHaveLength(5);
		for (const [key, open] of [
			["{Enter}", false],
			["{Enter}", true],
			[" ", false],
		] as const) {
			await userEvent.keyboard(key);
			await expect.poll(() => details(view).open).toBe(open);
		}
	});

	it('"breadcrumb/collapsed-focus": focus stays on the button, and Tab goes on to the steps it opened', async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		button(view).focus();
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => details(view).open).toBe(true);
		expect(document.activeElement).toBe(button(view));
		await userEvent.tab();
		expect(document.activeElement).toBe(links(view)[1]);
	});

	it('"breadcrumb/keyboard": Tab reaches each step that shows once, in order', async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		before(view).focus();
		const [home, , , headphones, studio] = links(view);
		for (const stop of [home, button(view), headphones, studio]) {
			await userEvent.tab();
			expect(document.activeElement).toBe(stop);
		}
		await userEvent.tab();
		expect(nav(view).contains(document.activeElement)).toBe(false);
	});

	it('"breadcrumb/collapsed-ends": the first step, the parent and the current page stay', async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		expect(shown(view)).toEqual(["Home", "Headphones", "Studio One"]);
	});

	it('"breadcrumb/collapsed-ends": two steps show at the least, and one more than fits collapses one', async () => {
		for (const max of [-1, 0, 1, 2]) {
			const view = await mount(BreadcrumbCase, { props: { max } });
			expect(shown(view), `maxItems ${max}`).toEqual(["Home", "Studio One"]);
			expect(names(view)).toEqual(all);
			await view.unmount();
		}
		const view = await mount(BreadcrumbCase, { props: { max: 4 } });
		expect(shown(view)).toEqual(["Home", "Audio", "Headphones", "Studio One"]);
		expect(details(view).querySelectorAll("a")).toHaveLength(1);
	});

	it('"breadcrumb/collapsed-ends": nothing collapses when the trail isn\'t longer than maxItems', async () => {
		for (const props of [{}, { max: 5 }, { max: 6 }, { scenario: "nan" as const }]) {
			const view = await mount(BreadcrumbCase, { props });
			expect(details(view), JSON.stringify(props)).toBeNull();
			expect(shown(view)).toEqual(all);
			await view.unmount();
		}
	});

	it("keeps the steps people opened open when the trail changes", interactive, async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		await userEvent.click(button(view));
		await expect.poll(() => details(view).open).toBe(true);
		await userEvent.click(before(view));
		await expect.poll(() => names(view)).toContain("Shop");
		expect(details(view).open).toBe(true);
		expect(shown(view)).toEqual(["Home", "Headphones", "Studio One"]);
	});

	it('"breadcrumb/root-element": the root is the nav, where attributes and classes land', async () => {
		const view = await mountScenario(BreadcrumbCase, "attributes");
		expect(nav(view).id).toBe("trail");
		expect(nav(view).classList.contains("page-trail")).toBe(true);
		expect(nav(view).getAttribute("aria-labelledby")).toBe("here");
	});

	it('"breadcrumb/root-element": listeners and refs land on the nav too', interactive, async () => {
		const view = await mountScenario(BreadcrumbCase, "attributes");
		await userEvent.click(separators(view)[0]!);
		// The size is on the trail's own root alone, and the ref reads it there.
		await expect.poll(() => view.emitted("pressed")).toEqual([["md"]]);
	});

	it(
		'"breadcrumb/router-links": the item slot takes a router\'s link, whose handler gets the click',
		interactive,
		async () => {
			const view = await mountScenario(BreadcrumbCase, "router");
			expect(nav(view).querySelectorAll("a.router-link")).toHaveLength(5);
			await userEvent.click(links(view)[0]!);
			await expect.poll(() => view.emitted("routed")).toEqual([["click", false]]);
		},
	);

	it('"breadcrumb/router-links": the slot gets each step, and which one is the current page', async () => {
		const view = await mountScenario(BreadcrumbCase, "router");
		expect(names(view)).toEqual(all);
		expect(current(view)).toEqual([links(view).at(-1)]);
	});

	it('"breadcrumb/role-and-name": getByRole finds the trail, and its links by name', async () => {
		const view = await mountScenario(BreadcrumbCase, "plain");
		const trail = view.getByRole("navigation", { name: "Breadcrumb", exact: true });
		for (const name of all) {
			await expect.element(trail.getByRole("link", { name, exact: true })).toBeVisible();
		}
	});

	it('"breadcrumb/deterministic-dom": parts render only when needed, with no generated ids', async () => {
		const parts = async (scenario: string) => {
			const view = await mountScenario(BreadcrumbCase, scenario);
			expect(nav(view).querySelectorAll("[id]")).toHaveLength(0);
			const slots = [...nav(view).querySelectorAll("[data-slot]")].map((part) =>
				part.getAttribute("data-slot"),
			);
			await view.unmount();
			return new Set(slots);
		};
		expect(await parts("single")).toEqual(new Set(["item", "label", "list"]));
		expect(await parts("plain")).toEqual(new Set(["item", "label", "list", "separator"]));
		expect(await parts("collapsed")).toEqual(
			new Set(["item", "label", "list", "more", "separator", "trigger"]),
		);
	});

	it('"breadcrumb/data-attributes": size and color are data-*, and the Links take the color', async () => {
		for (const [scenario, size, color] of [
			["plain", "md", "primary"],
			["translated", "sm", "neutral"],
			["single", "lg", "primary"],
		] as const) {
			const view = await mountScenario(BreadcrumbCase, scenario);
			expect(nav(view).getAttribute("data-size")).toBe(size);
			expect(nav(view).getAttribute("data-color")).toBe(color);
			for (const link of links(view)) {
				expect(link.getAttribute("data-color")).toBe(color);
			}
			await view.unmount();
		}
	});

	it('"breadcrumb/current-look": the current page is heavier, in the text\'s color, underlined on hover only', async () => {
		const view = await mountScenario(BreadcrumbCase, "plain");
		const [home] = links(view);
		const [page] = current(view);
		await inBothOrders(async (last) => {
			const style = getComputedStyle(page!);
			expect(style.fontWeight).toBe("600");
			expect(getComputedStyle(home!).fontWeight).toBe("400");
			expect(style.color, last).toBe(getComputedStyle(view.container).color);
			expect(getComputedStyle(home!).color).not.toBe(style.color);
			expect(style.textDecorationLine, last).toBe("none");
			await userEvent.hover(page!);
			expect(style.textDecorationLine, last).toBe("underline");
			expect(style.textDecorationThickness, last).toBe("1px");
			await userEvent.unhover(page!);
		});
	});

	it('"breadcrumb/focus-visible": the button for the collapsed steps has a 2px outline', async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		before(view).focus();
		await userEvent.tab();
		await userEvent.tab();
		expect(document.activeElement).toBe(button(view));
		const style = getComputedStyle(button(view));
		expect(style.outlineStyle).toBe("solid");
		expect(style.outlineWidth).toBe("2px");
	});

	it('"breadcrumb/target-size": each step and the button are at least 24 × 24px, with short names in small text', async () => {
		const view = await mount(BreadcrumbCase, { props: { scenario: "short" } });
		details(view).open = true;
		await inBothOrders((last) => {
			for (const target of [...links(view), button(view)]) {
				const { width, height } = target.getBoundingClientRect();
				expect(width, `${target.textContent}, ${last} last`).toBeGreaterThanOrEqual(24);
				expect(height, `${target.textContent}, ${last} last`).toBeGreaterThanOrEqual(24);
			}
		});
	});

	it('"breadcrumb/wraps" and "breadcrumb/whole-names": the trail, a long name and a long word wrap', async () => {
		const view = await mount(BreadcrumbCase, { props: { scenario: "narrow" } });
		const box = view.container.querySelector<HTMLElement>(".narrow")!;
		expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
		const edge = box.getBoundingClientRect().right;
		for (const link of links(view)) {
			expect(link.getBoundingClientRect().right, link.textContent).toBeLessThanOrEqual(edge + 0.5);
			expect(link.scrollWidth, link.textContent).toBeLessThanOrEqual(link.clientWidth);
		}
		// Each separator is on the first line of the step after it.
		for (const separator of separators(view)) {
			expect(top(separator)).toBe(
				top(separator.nextElementSibling!.querySelector("a") ?? separator.nextElementSibling!),
			);
		}
	});

	it("opens the collapsed steps in the same line", async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		const height = nav(view).offsetHeight;
		const lineTop = top(button(view));
		await userEvent.click(button(view));
		await expect.poll(() => details(view).open).toBe(true);
		expect(nav(view).offsetHeight).toBe(height);
		for (const link of links(view)) {
			expect(top(link), link.textContent).toBe(lineTop);
		}
	});

	it("opens the collapsed steps in the lines of a trail that wraps, and the button stays put", async () => {
		const view = await mountScenario(BreadcrumbCase, "collapsed");
		view.container.style.width = "12rem";
		const place = () => [button(view).getBoundingClientRect().left, top(button(view))];
		const closed = place();
		expect(closed[1]).toBe(top(links(view)[0]!));
		await userEvent.click(button(view));
		await expect.poll(() => details(view).open).toBe(true);
		expect(place()).toEqual(closed);
		// Every line starts at the trail's own edge, with a step or the space before a separator.
		const start = list(view).getBoundingClientRect().left;
		const lines = new Map<number, number>();
		for (const part of [...separators(view), ...links(view)]) {
			const { left } = part.getBoundingClientRect();
			lines.set(top(part), Math.min(lines.get(top(part)) ?? left, left));
		}
		expect(lines.size).toBeGreaterThan(1);
		for (const left of lines.values()) {
			expect(left - start).toBeLessThanOrEqual(4.5);
		}
		view.container.style.width = "";
	});

	it('"breadcrumb/mirrors-in-rtl": the chevrons are mirrored, and the first step is on the right', async () => {
		const view = await mountScenario(BreadcrumbCase, "plain");
		expect(getComputedStyle(separators(view)[0]!).scale).toBe("1");
		await view.unmount();
		const rtl = await mount(BreadcrumbCase, { props: { scenario: "rtl" } });
		expect(getComputedStyle(separators(rtl)[0]!).scale).toBe("-1 1");
		const [home, next] = links(rtl).map((link) => link.getBoundingClientRect().left);
		expect(home!).toBeGreaterThan(next!);
	});

	it('"breadcrumb/mirrors-in-rtl": the closest dir decides, whatever the language', async () => {
		const view = await mount(BreadcrumbCase, { props: { scenario: "rtl" } });
		const scales = [...view.container.querySelectorAll("nav.breadcrumb")].map((trail) => [
			...new Set(
				[...trail.querySelectorAll('[data-slot="separator"]')].map(
					(separator) => getComputedStyle(separator).scale,
				),
			),
		]);
		expect(scales).toEqual([["-1 1"], ["1"], ["-1 1"]]);
	});
});
