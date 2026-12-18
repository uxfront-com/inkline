import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import CardBaseCase from "./CardBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const cards = (view: Page) => [
	...view.container.querySelectorAll<HTMLElement>(
		":is(article, section, div, li):has(> [data-slot='header'])",
	),
];
const card = (view: Page) => cards(view)[0]!;
const slot = (view: Page, name: string) =>
	card(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);
const INTERACTIVE = "a[href], button, input, select, textarea, summary, [tabindex]";

describeTargets("card/card-base", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["full", "heading", "section", "div", "level5", "level6", "router"]) {
			const view = await mountScenario(CardBaseCase, scenario);
			await view.expectParity(scenario);
			expect(slot(view, "heading")).not.toBeNull();
			await view.unmount();
		}
	});

	it("card/semantic-element is an article by default, or a section or a div, and never a link or a button", async () => {
		const expected: Record<string, string> = {
			heading: "article",
			section: "section",
			div: "div",
		};
		for (const [scenario, element] of Object.entries(expected)) {
			const view = await mountScenario(CardBaseCase, scenario);
			expect(card(view).localName).toBe(element);
			expect(card(view).hasAttribute("role")).toBe(false);
			expect(card(view).closest("a, button")).toBeNull();
			await view.unmount();
		}
	});

	it("card/heading renders its heading at the level you pick, 3 by default", async () => {
		const expected: Record<string, string> = {
			heading: "h3",
			section: "h2",
			div: "h4",
			level5: "h5",
			level6: "h6",
		};
		for (const [scenario, tag] of Object.entries(expected)) {
			const view = await mountScenario(CardBaseCase, scenario);
			expect(slot(view, "heading")?.localName).toBe(tag);
			expect(slot(view, "heading")?.textContent?.trim()).toBe("Difference Engine");
			await view.unmount();
		}
	});

	it("card/heading-first puts the heading first, and the eyebrow and the media after it", async () => {
		const view = await mountScenario(CardBaseCase, "full");
		const parts = [...card(view).querySelectorAll("[data-slot]")].map((part) =>
			part.getAttribute("data-slot"),
		);
		expect(parts).toEqual([
			"header",
			"heading",
			"link",
			"eyebrow",
			"media",
			"body",
			"actions",
			"footer",
		]);
		expect(card(view).firstElementChild).toBe(slot(view, "header"));
		expect(slot(view, "header")?.firstElementChild).toBe(slot(view, "heading"));
	});

	it("card/data-attributes marks each part with data-slot, and adds no class of its own", async () => {
		const view = await mountScenario(CardBaseCase, "full");
		for (const part of [
			"header",
			"heading",
			"link",
			"eyebrow",
			"media",
			"body",
			"actions",
			"footer",
		]) {
			expect(slot(view, part), part).not.toBeNull();
			expect(slot(view, part)?.className, part).toBe("");
		}
		expect(card(view).className).toBe("mine");
	});

	it("card/deterministic-dom renders only the header for a card with only a heading, and no id", async () => {
		const view = await mountScenario(CardBaseCase, "heading");
		expect([...card(view).children].map((child) => child.getAttribute("data-slot"))).toEqual([
			"header",
		]);
		expect(
			[...slot(view, "header")!.children].map((child) => child.getAttribute("data-slot")),
		).toEqual(["heading"]);
		expect(card(view).querySelectorAll("[id]")).toHaveLength(0);
		expect(slot(view, "link")).toBeNull();
		const first = card(view).outerHTML;
		await view.unmount();
		const again = await mountScenario(CardBaseCase, "heading");
		expect(card(again).outerHTML).toBe(first);
	});

	it("card/stretched-link has one link, in its heading, and no wrapping link", async () => {
		const view = await mountScenario(CardBaseCase, "full");
		const links = [...card(view).querySelectorAll("a[href]")];
		expect(links).toHaveLength(1);
		expect(links[0]!.parentElement).toBe(slot(view, "heading"));
		expect(links[0]!.getAttribute("href")).toBe("#analytical-engine");
		expect(card(view).closest("a")).toBeNull();
		expect(card(view).hasAttribute("role")).toBe(false);
		expect(card(view).hasAttribute("tabindex")).toBe(false);
	});

	it("card/no-nesting keeps the heading's text alone in the link", async () => {
		const view = await mountScenario(CardBaseCase, "full");
		const link = slot(view, "link")!;
		expect(link.querySelector(INTERACTIVE)).toBeNull();
		expect(link.textContent?.trim()).toBe("Analytical Engine");
	});

	it("card/link-name and card/role-and-name find the card by its heading, and its link by the heading alone", async () => {
		const view = await mountScenario(CardBaseCase, "full");
		await expect.element(view.getByRole("heading", { name: "Analytical Engine" })).toBeVisible();
		await expect
			.element(view.getByRole("link", { name: "Analytical Engine", exact: true }))
			.toBeVisible();
		await expect.element(view.getByRole("article")).toBeVisible();
	});

	it(
		"card/root-element puts your class, id, lang and listeners on the card",
		interactive,
		async () => {
			const view = await mountScenario(CardBaseCase, "full");
			expect(card(view).classList.contains("mine")).toBe(true);
			expect(card(view).id).toBe("engine");
			expect(card(view).getAttribute("lang")).toBe("en");
			// A listener for copying, since a click handler on a card is what the standard rules out.
			slot(view, "body")!.dispatchEvent(new Event("copy", { bubbles: true }));
			expect(view.emitted("press")).toHaveLength(1);
		},
	);

	it("card/router-links keeps a link of yours in headingContent as the heading's one link", async () => {
		const view = await mountScenario(CardBaseCase, "router");
		const links = [...card(view).querySelectorAll("a[href]")];
		expect(links).toHaveLength(1);
		expect(links[0]!.closest('[data-slot="heading"]')).toBe(slot(view, "heading"));
		expect(slot(view, "link")).toBeNull();
		await expect.element(view.getByRole("link", { name: "Note G" })).toBeVisible();
	});

	it("card/list-of-cards is a valid list item in an <li> of the page's own", async () => {
		const view = await mountScenario(CardBaseCase, "list");
		await view.expectParity("list");
		expect(cards(view).map((element) => element.localName)).toEqual(["article", "article"]);
		expect(view.getByRole("listitem").all()).toHaveLength(2);
		await expect.element(view.locator).toHaveNoAxeViolations();
	});
});
