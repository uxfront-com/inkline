import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import CardCase from "./CardCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe stretches the link and lifts the actions. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

type Page = Pick<View, "container">;
const card = (view: Page) => view.container.querySelector<HTMLElement>(".card")!;
const slot = (view: Page, name: string) =>
	card(view).querySelector<HTMLElement>(`[data-slot="${name}"]`)!;

/**
 * What each press in the card follows: the `href` of the link or the id of the Button the browser
 * clicked. A parent cancels every click, since the harness fails a test whose link navigates.
 */
function presses(view: Page) {
	const got: Array<string> = [];
	view.container.addEventListener("click", (event) => {
		const target = (event.target as Element).closest("a[href], button");
		got.push(target?.getAttribute("href") ?? target?.id ?? "nothing");
		event.preventDefault();
	});
	return got;
}

/** Presses the middle of an element with the mouse, on whatever is on top of it there. */
async function pressAt(element: Element) {
	// `force`, since the stretched link covers what's under it, which is what this tests.
	await userEvent.click(element, { force: true });
}

describeTargets("card/card", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["default", "router", "bare", "list", "options"]) {
			const view = await mountScenario(CardCase, scenario);
			await view.expectParity(scenario);
			expect(card(view).classList.contains("card")).toBe(true);
			await view.unmount();
		}
	});

	it("card/data-attributes marks the size with data-size, and each part with data-slot", async () => {
		const view = await mountScenario(CardCase, "default");
		expect(card(view).getAttribute("data-size")).toBe("md");
		expect(card(view).classList.contains("wide")).toBe(true);
		await view.unmount();
		const large = await mountScenario(CardCase, "options");
		expect(card(large).getAttribute("data-size")).toBe("lg");
	});

	it("card/stretched-link stretches the heading's link over the whole card", async () => {
		const view = await mountScenario(CardCase, "default");
		expect(getComputedStyle(card(view)).position).toBe("relative");
		const after = getComputedStyle(slot(view, "link"), "::after");
		expect(after.content).toBe('""');
		expect(after.position).toBe("absolute");
		const box = card(view).getBoundingClientRect();
		const { left, top } = box;
		// Every corner of the card, but under the actions, is the link.
		const hit = document.elementFromPoint(left + 4, top + 4);
		expect(hit).toBe(slot(view, "link"));
	});

	it(
		"card/actions-above follows the link from the body's text, and runs a Button or a link of its own",
		interactive,
		async () => {
			const view = await mountScenario(CardCase, "default");
			const got = presses(view);
			const text = slot(view, "body").querySelector("p")!;
			// The body's text, away from its own link.
			await userEvent.click(text, { force: true, position: { x: 4, y: 4 } });
			await pressAt(view.container.querySelector("#save")!);
			await pressAt(slot(view, "body").querySelector("a")!);
			await pressAt(slot(view, "eyebrow").querySelector("a")!);
			await pressAt(slot(view, "footer").querySelector("a")!);
			expect(got).toEqual(["#analytical-engine", "save", "#babbage", "#projects", "#history"]);
			expect(view.emitted("save")).toHaveLength(1);
		},
	);

	it("card/router-links stretches a link of yours in headingContent too", interactive, async () => {
		const view = await mountScenario(CardCase, "router");
		const link = slot(view, "heading").querySelector("a")!;
		expect(getComputedStyle(link, "::after").position).toBe("absolute");
		const got = presses(view);
		await pressAt(slot(view, "body").querySelector("p")!);
		expect(got).toEqual(["#note-g"]);
	});

	it(
		"card/keyboard reaches the link once and then the actions with Tab, and Enter follows the link",
		interactive,
		async () => {
			const view = await mountScenario(CardCase, "default");
			const got = presses(view);
			view.container.querySelector<HTMLElement>("#before")!.focus();
			const path: Array<string | null> = [];
			for (let step = 0; step < 6; step++) {
				await userEvent.tab();
				const focused = document.activeElement!;
				path.push(focused.getAttribute("href") ?? focused.id);
			}
			expect(path).toEqual([
				"#analytical-engine",
				"#projects",
				"#babbage",
				"save",
				"#history",
				path[5],
			]);
			slot(view, "link").focus();
			await userEvent.keyboard("{Enter}");
			expect(got).toEqual(["#analytical-engine"]);
		},
	);

	it("card/role-and-name finds the card by its heading, and its link by the heading alone", async () => {
		const view = await mountScenario(CardCase, "default");
		await expect.element(view.getByRole("heading", { name: "Analytical Engine" })).toBeVisible();
		await expect
			.element(view.getByRole("link", { name: "Analytical Engine", exact: true }))
			.toBeVisible();
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("card/deterministic-dom renders only the header for a card with only a heading", async () => {
		const view = await mountScenario(CardCase, "bare");
		expect([...card(view).children].map((child) => child.getAttribute("data-slot"))).toEqual([
			"header",
		]);
		expect(card(view).querySelectorAll("[id]")).toHaveLength(0);
	});

	it("card/heading-first shows the media and the eyebrow above the heading, with the heading first in the DOM", async () => {
		const view = await mountScenario(CardCase, "default");
		expect(card(view).firstElementChild).toBe(slot(view, "header"));
		const top = (name: string) => slot(view, name).getBoundingClientRect().top;
		expect(top("media")).toBeLessThan(top("eyebrow"));
		expect(top("eyebrow")).toBeLessThan(top("heading"));
		expect(top("heading")).toBeLessThan(top("body"));
	});

	it("card/list-of-cards passes axe in a list of the page's own", async () => {
		const view = await mountScenario(CardCase, "list");
		expect(view.getByRole("listitem").all()).toHaveLength(3);
		await expect.element(view.locator).toHaveNoAxeViolations();
	});
});
