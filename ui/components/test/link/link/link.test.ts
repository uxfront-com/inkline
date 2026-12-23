import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, beforeEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import LinkCase from "./LinkCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe draws the underline and sizes a standalone link. Spec
// files share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

// Notes what the browser would follow: a click on a link that nothing cancelled. The harness cancels
// those itself on `window`, and frameworks listen as far up as `document`, so each click adds a
// listener there as it starts, which runs after theirs and before the harness's. It cancels the click
// once that's noted, since the harness fails a test whose link navigates.
const followed: Array<string | null> = [];
function follow(event: MouseEvent) {
	const link = (event.target as Element).closest("a");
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
const link = (view: Page) => view.container.querySelector<HTMLAnchorElement>("a.link")!;
const slot = (view: Page, name: string) =>
	link(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);
const parts = (view: Page) =>
	[...link(view).children].map((child) => child.getAttribute("data-slot"));

describeTargets("link/link", () => {
	it("renders the same on every target", async () => {
		for (const scenario of [
			"plain",
			"slotted",
			"placeholder",
			"icons",
			"new-tab",
			"translated",
			"same-tab",
			"empty-href",
			"full",
			"attributes",
			"router",
			"menu",
		]) {
			const view = await mountScenario(LinkCase, scenario);
			await view.expectParity(scenario);
			expect(link(view)).not.toBeNull();
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it('"link/native-element": it\'s an <a> with an href, and adds no role or tabindex', async () => {
		const view = await mountScenario(LinkCase, "plain");
		expect(link(view).localName).toBe("a");
		expect(link(view).getAttribute("href")).toBe("#invoices");
		expect(link(view).hasAttribute("role")).toBe(false);
		expect(link(view).hasAttribute("tabindex")).toBe(false);
	});

	it('"link/native-element": without an href it isn\'t a link, takes no focus and looks like text', async () => {
		const view = await mountScenario(LinkCase, "placeholder");
		expect(link(view).hasAttribute("href")).toBe(false);
		expect(link(view).textContent?.trim()).toBe("Invoices");
		await expect.element(view.locator).toHaveAriaTree(`
- button "Before"
- text: Invoices
`);
		view.container.querySelector<HTMLElement>("#before")!.focus();
		await userEvent.tab();
		expect(document.activeElement).not.toBe(link(view));
		const style = getComputedStyle(link(view));
		expect(style.textDecorationLine).toBe("none");
		expect(style.color).toBe(getComputedStyle(view.container).color);
	});

	it('"link/keyboard": Tab reaches it once, and Enter follows it', async () => {
		const view = await mountScenario(LinkCase, "plain");
		view.container.querySelector<HTMLElement>("#before")!.focus();
		await userEvent.tab();
		expect(document.activeElement).toBe(link(view));
		await userEvent.keyboard("{Enter}");
		expect(followed).toEqual(["#invoices"]);
		await userEvent.tab();
		expect(link(view).contains(document.activeElement)).toBe(false);
	});

	it('"link/role-and-name": getByRole finds it by its label, or by its slotted text', async () => {
		const view = await mountScenario(LinkCase, "plain");
		await expect.element(view.getByRole("link", { name: "Invoices", exact: true })).toBeVisible();
		await view.unmount();
		const slotted = await mountScenario(LinkCase, "slotted");
		await expect
			.element(slotted.getByRole("link", { name: "Receipts", exact: true }))
			.toBeVisible();
		expect(link(slotted).textContent).not.toContain("Ignored");
	});

	it('"link/decorative-icons": its icons are hidden, so the text alone names it', async () => {
		const view = await mountScenario(LinkCase, "icons");
		for (const name of ["leading", "trailing"]) {
			expect(slot(view, name)!.querySelector(`[data-icon="${name}"]`)).not.toBeNull();
			expect(slot(view, name)!.getAttribute("aria-hidden")).toBe("true");
		}
		await expect.element(view.getByRole("link", { name: "Invoices", exact: true })).toBeVisible();
	});

	it('"link/new-tab-words": a new-tab link says so in visible words that are part of its name', async () => {
		const view = await mountScenario(LinkCase, "new-tab");
		const words = slot(view, "new-tab")!;
		// The space is part of the words, so reformatting the markup can't lose it.
		expect(words.textContent).toBe(" (opens in new tab)");
		expect(words.hasAttribute("aria-hidden")).toBe(false);
		await expect
			.element(view.getByRole("link", { name: "Tax rates (opens in new tab)", exact: true }))
			.toBeVisible();
		expect(words.getBoundingClientRect().width).toBeGreaterThan(24);
	});

	it('"link/new-tab-words": takes the words in another language', async () => {
		const view = await mountScenario(LinkCase, "translated");
		await expect
			.element(view.getByRole("link", { name: "Steuersätze (öffnet in neuem Tab)", exact: true }))
			.toBeVisible();
	});

	it('"link/new-tab-words": says nothing in the same tab, and says so with an empty href', async () => {
		const view = await mountScenario(LinkCase, "same-tab");
		expect(link(view).getAttribute("target")).toBe("_self");
		expect(slot(view, "new-tab")).toBeNull();
		await view.unmount();
		const empty = await mountScenario(LinkCase, "empty-href");
		expect(link(empty).getAttribute("href")).toBe("");
		expect(slot(empty, "new-tab")!.textContent).toBe(" (opens in new tab)");
	});

	it('"link/safe-rel": adds no rel of its own, since browsers already apply noopener', async () => {
		const view = await mountScenario(LinkCase, "new-tab");
		expect(link(view).getAttribute("target")).toBe("_blank");
		expect(link(view).hasAttribute("rel")).toBe(false);
	});

	it('"link/root-element": the root is the link, where attributes and classes land', async () => {
		const view = await mountScenario(LinkCase, "attributes");
		const root = link(view);
		expect(root.classList.contains("report-link")).toBe(true);
		for (const [name, value] of Object.entries({
			id: "report",
			download: "report.pdf",
			rel: "noreferrer",
			hreflang: "en",
			"aria-current": "page",
		})) {
			expect(root.getAttribute(name), name).toBe(value);
		}
	});

	it('"link/root-element": listeners and refs land on the link too', interactive, async () => {
		const view = await mountScenario(LinkCase, "attributes");
		view.container.querySelector<HTMLElement>("#before")!.focus();
		await userEvent.tab();
		await expect.poll(() => view.emitted("focused")).toEqual([["report"]]);
	});

	it(
		'"link/router-links": a handler gets the click and can cancel it, and the href stays',
		interactive,
		async () => {
			const view = await mountScenario(LinkCase, "router");
			await userEvent.click(link(view));
			await expect.poll(() => view.emitted("routed")).toEqual([["click", false]]);
			expect(followed).toEqual([]);
			expect(link(view).getAttribute("href")).toBe("#settings");
		},
	);

	it(
		'"link/router-links": a click the handler leaves alone reaches the browser',
		interactive,
		async () => {
			const view = await mountScenario(LinkCase, "router");
			await userEvent.click(link(view), { modifiers: ["Shift"] });
			await expect.poll(() => view.emitted("routed")).toEqual([["click", true]]);
			expect(followed).toEqual(["#settings"]);
		},
	);

	it('"link/stateless": a click with no handler reaches the browser, on every target', async () => {
		const view = await mountScenario(LinkCase, "plain");
		await userEvent.click(link(view));
		expect(followed).toEqual(["#invoices"]);
	});

	it('"link/deterministic-dom": parts render only when given, in order, with no generated ids', async () => {
		const rendered = async (scenario: string) => {
			const view = await mountScenario(LinkCase, scenario);
			expect(link(view).querySelectorAll("[id]")).toHaveLength(0);
			const names = parts(view);
			await view.unmount();
			return names;
		};
		expect(await rendered("plain")).toEqual(["label"]);
		expect(await rendered("placeholder")).toEqual(["label"]);
		expect(await rendered("icons")).toEqual(["leading", "label", "trailing"]);
		expect(await rendered("new-tab")).toEqual(["label", "new-tab"]);
		expect(await rendered("full")).toEqual(["leading", "label", "trailing", "new-tab"]);
	});

	it('"link/data-attributes": variant and color are data-*', async () => {
		const view = await mountScenario(LinkCase, "plain");
		expect(link(view).getAttribute("data-variant")).toBe("inline");
		expect(link(view).getAttribute("data-color")).toBe("primary");
		await view.unmount();
		const full = await mountScenario(LinkCase, "full");
		expect(link(full).getAttribute("data-variant")).toBe("standalone");
		expect(link(full).getAttribute("data-color")).toBe("neutral");
	});

	it('"link/underlined": inline is underlined at rest, and standalone isn\'t', async () => {
		const view = await mountScenario(LinkCase, "plain");
		const style = getComputedStyle(link(view));
		expect(style.textDecorationLine).toBe("underline");
		expect(style.textDecorationThickness).toBe("1px");
		expect(style.display).toBe("inline");
		await view.unmount();
		const standalone = await mount(LinkCase, { props: { variant: "standalone" } });
		expect(getComputedStyle(link(standalone)).textDecorationLine).toBe("none");
	});

	it('"link/hover": hover changes the underline, and never the color or the size', async () => {
		for (const [variant, thickness] of [
			["inline", "2px"],
			["standalone", "1px"],
		] as const) {
			const view = await mount(LinkCase, { props: { variant, color: "neutral" } });
			const rest = link(view).getBoundingClientRect();
			const color = getComputedStyle(link(view)).color;
			await userEvent.hover(link(view));
			const style = getComputedStyle(link(view));
			expect(style.textDecorationLine).toBe("underline");
			expect(style.textDecorationThickness).toBe(thickness);
			expect(style.color).toBe(color);
			expect(link(view).getBoundingClientRect()).toEqual(rest);
			await userEvent.unhover(link(view));
			await view.unmount();
		}
	});

	it('"link/current-look": the current page has a 3px underline, on hover too, at the same size', async () => {
		const view = await mountScenario(LinkCase, "menu");
		const [other, current] = view.container.querySelectorAll<HTMLElement>("a.link");
		expect(getComputedStyle(other!).textDecorationLine).toBe("none");
		expect(getComputedStyle(current!).textDecorationLine).toBe("underline");
		expect(getComputedStyle(current!).textDecorationThickness).toBe("3px");
		expect(current!.offsetHeight).toBe(other!.offsetHeight);
		await userEvent.hover(current!);
		expect(getComputedStyle(current!).textDecorationThickness).toBe("3px");
		await userEvent.unhover(current!);
	});

	it('"link/target-size": a standalone link is at least 24 × 24px, in small text too', async () => {
		const view = await mount(LinkCase, { props: { scenario: "small" } });
		const { width, height } = link(view).getBoundingClientRect();
		expect(width).toBeGreaterThanOrEqual(24);
		expect(height).toBeGreaterThanOrEqual(24);
	});

	it('"link/wraps": an inline link wraps with its sentence, and nothing is cut off', async () => {
		const view = await mount(LinkCase, { props: { scenario: "narrow" } });
		expect(link(view).getClientRects().length).toBeGreaterThan(1);
		const sentence = view.container.querySelector("p")!;
		expect(sentence.scrollWidth).toBeLessThanOrEqual(sentence.clientWidth);
	});
});
