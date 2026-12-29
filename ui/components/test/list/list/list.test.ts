import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import ListCase from "./ListCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe stretches the label over the row and lifts the
// actions. Spec files share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

type Page = Pick<View, "container">;
const all = (view: Page, selector: string) => [
	...view.container.querySelectorAll<HTMLElement>(selector),
];
const find = (view: Page, selector: string) => all(view, selector)[0]!;
const list = (view: Page) => find(view, ".list");
const rows = (view: Page) => all(view, ".list > *");
const parts = (within: Element) =>
	[...within.querySelectorAll<HTMLElement>("[data-slot]")].map((part) => part.dataset.slot);
const log = (view: Page) => find(view, "#log").textContent;
/** The control on top at a point of an element, as the browser would press it. */
const onTop = (element: Element, x: number, y: number) => {
	const box = element.getBoundingClientRect();
	return document
		.elementFromPoint(box.left + box.width * x, box.top + box.height * y)
		?.closest("a, button");
};

/** The `href` of each link that's followed. The harness fails a test whose link navigates. */
function follows(view: Page) {
	const got: Array<string | null> = [];
	view.container.addEventListener("click", (event) => {
		const link = (event.target as Element).closest("a");
		if (link) {
			event.preventDefault();
			got.push(link.getAttribute("href"));
		}
	});
	return got;
}
/** Presses the middle of an element with the mouse, on whatever is on top of it there. */
const pressAt = (element: Element) => userEvent.click(element, { force: true });

describeTargets("list/list", () => {
	it("list/deterministic-dom renders the same on every target, with no ids of its own", async () => {
		for (const scenario of [
			"links",
			"plain",
			"buttons",
			"router",
			"groups",
			"slots",
			"parts",
			"long",
		]) {
			const view = await mountScenario(ListCase, scenario);
			await view.expectParity(scenario);
			expect(all(view, ".list li[id], .list li [id]:not([id^='in-'])")).toEqual([]);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("list/list-role is a list by role, a ul or an ol", async () => {
		const links = await mountScenario(ListCase, "links");
		expect(list(links).localName).toBe("ul");
		expect(list(links).getAttribute("role")).toBe("list");
		expect(links.getByRole("list").elements()).toEqual([list(links)]);
		await links.unmount();
		const plain = await mountScenario(ListCase, "plain");
		expect(list(plain).localName).toBe("ol");
		expect(list(plain).getAttribute("role")).toBe("list");
	});

	it("list/items has an li for each row and nothing else, for plain rows, linked rows and groups", async () => {
		for (const [scenario, counts] of [
			["plain", [2]],
			["links", [3]],
			["groups", [3, 2]],
		] as const) {
			const view = await mountScenario(ListCase, scenario);
			const lists = view.getByRole("list").all();
			expect(lists.map((each) => each.getByRole("listitem").elements().length)).toEqual(counts);
			for (const each of all(view, ".list")) {
				expect([...each.children].every((row) => row.localName === "li")).toBe(true);
			}
			await view.unmount();
		}
	});

	it("list/named takes its name from `label`, or from the heading above it", async () => {
		const plain = await mountScenario(ListCase, "plain");
		expect(plain.getByRole("list", { name: "Shopping" }).elements()).toHaveLength(1);
		await plain.unmount();
		const groups = await mountScenario(ListCase, "groups");
		const today = groups.getByRole("list", { name: "Today", exact: true });
		const before = groups.getByRole("list", { name: "Yesterday", exact: true });
		expect(today.getByRole("listitem").elements()).toHaveLength(3);
		expect(before.getByRole("listitem").elements()).toHaveLength(2);
		// The heading wins, so the label isn't there to disagree with it.
		expect((today.element() as HTMLElement).hasAttribute("aria-label")).toBe(false);
	});

	it("list/data-attributes marks the size, the lines, each part and the current row", async () => {
		const view = await mountScenario(ListCase, "links");
		expect(list(view).dataset.size).toBe("lg");
		expect(list(view).hasAttribute("data-divided")).toBe(true);
		expect(rows(view).map((row) => row.dataset.slot)).toEqual(["item", "item", "item"]);
		expect(rows(view).map((row) => row.hasAttribute("data-current"))).toEqual([false, true, false]);
		await view.unmount();
		const plain = await mountScenario(ListCase, "plain");
		expect(list(plain).dataset.size).toBe("md");
		expect(list(plain).hasAttribute("data-divided")).toBe(false);
	});

	it("list/root-element puts the page's attributes on the list", async () => {
		const view = await mountScenario(ListCase, "links");
		expect(list(view).id).toBe("mine");
		expect(list(view).lang).toBe("en");
		expect(list(view).classList.contains("wide")).toBe(true);
	});

	it("list/reading-order has a row's parts in the order they show", async () => {
		const view = await mountScenario(ListCase, "links");
		const row = rows(view)[0]!;
		expect(parts(row)).toEqual([
			"media",
			"content",
			"label",
			"link",
			"description",
			"meta",
			"actions",
		]);
		const lefts = [...row.children].map((part) => part.getBoundingClientRect().left);
		expect(lefts).toEqual([...lefts].sort((a, b) => a - b));
		const [label, description] = ["label", "description"].map((name) =>
			row.querySelector(`[data-slot="${name}"]`)!.getBoundingClientRect(),
		);
		expect(label!.bottom).toBeLessThanOrEqual(description!.top);
	});

	it("list/optional-parts leaves no element for a part that isn't given, one at a time", async () => {
		const every = ["media", "content", "label", "link", "description", "meta", "actions"];
		const view = await mountScenario(ListCase, "parts");
		for (const [id, left] of [
			["no-media", "media"],
			["no-description", "description"],
			["no-meta", "meta"],
			["no-actions", "actions"],
			["no-link", "link"],
		] as const) {
			const row = find(view, `#${id} li`);
			expect(parts(row), id).toEqual(every.filter((part) => part !== left));
			expect([...row.querySelectorAll("*")].filter((part) => !part.textContent.trim())).toEqual([]);
		}
		await view.unmount();
		const plain = await mountScenario(ListCase, "plain");
		expect(parts(rows(plain)[0]!)).toEqual(["content", "label"]);
	});

	it("list/slots gives each part's slot its row", async () => {
		const view = await mountScenario(ListCase, "slots");
		const text = (name: string) => find(view, `[data-slot="${name}"]`).textContent.trim();
		expect(text("media")).toBe("AL");
		expect(text("label")).toBe("Ada Lovelace, AL");
		expect(text("description")).toBe("Team of ada");
		expect(text("meta")).toBe("Owner");
		expect(text("actions")).toBe("Remove ada");
	});

	it("list/dividers draws a line between rows, with no element for it", async () => {
		const view = await mountScenario(ListCase, "links");
		const lines = rows(view).map((row) => getComputedStyle(row).borderTopWidth);
		expect(lines).toEqual(["0px", "1px", "1px"]);
		expect(rows(view)).toHaveLength(3);
		await view.unmount();
		const plain = await mountScenario(ListCase, "plain");
		expect(rows(plain).map((row) => getComputedStyle(row).borderTopWidth)).toEqual(["0px", "0px"]);
	});

	it("list/current-attribute marks the current link with page and a current button with true", async () => {
		const links = await mountScenario(ListCase, "links");
		expect(all(links, "[aria-current]")).toEqual([find(links, 'a[href="#alan"]')]);
		expect(find(links, "[aria-current]").getAttribute("aria-current")).toBe("page");
		// The bar is on that row alone.
		const bars = rows(links).map((row) => getComputedStyle(row, "::before").borderLeftWidth);
		expect(getComputedStyle(rows(links)[1]!, "::before").content).toBe('""');
		expect(bars[1]).toBe("3px");
		expect(getComputedStyle(rows(links)[0]!, "::before").content).toBe("none");
		await links.unmount();
		const buttons = await mountScenario(ListCase, "buttons");
		expect(all(buttons, "[aria-current]").map((element) => element.localName)).toEqual(["button"]);
		expect(find(buttons, "[aria-current]").getAttribute("aria-current")).toBe("true");
		expect(find(buttons, "[data-current]").contains(find(buttons, "[aria-current]"))).toBe(true);
	});

	it("list/no-nesting has no control inside another", async () => {
		for (const scenario of ["links", "buttons", "router", "slots"]) {
			const view = await mountScenario(ListCase, scenario);
			expect(all(view, ":is(a, button) :is(a, button, input, select, textarea)")).toEqual(
				// The page put a `<b>` in the row's own link there, and nothing people can press.
				[],
			);
			await view.unmount();
		}
	});

	it(
		"list/row-press follows a row's link from anywhere on it, and an action does only its own job",
		interactive,
		async () => {
			const view = await mountScenario(ListCase, "links");
			const followed = follows(view);
			await pressAt(rows(view)[1]!.querySelector('[data-slot="meta"]')!);
			await expect.poll(() => followed).toEqual(["#alan"]);
			await pressAt(rows(view)[0]!.querySelector('[data-slot="media"]')!);
			await expect.poll(() => followed).toEqual(["#alan", "#ada"]);
			// Every corner of the row is the link.
			for (const x of [0.01, 0.99]) {
				for (const y of [0.05, 0.95]) {
					expect(onTop(rows(view)[2]!, x, y)?.getAttribute("href")).toBe("#grace");
				}
			}
			await userEvent.click(view.getByRole("button", { name: "Remove Grace Hopper" }));
			await expect.poll(() => log(view)).toBe("remove grace");
			expect(followed).toEqual(["#alan", "#ada"]);
		},
	);

	it(
		"list/row-press presses a row's button from anywhere on it, and an action does only its own job",
		interactive,
		async () => {
			const view = await mountScenario(ListCase, "buttons");
			const button = view.getByRole("button", { name: "Bread", exact: true }).element();
			await pressAt(rows(view)[1]!.querySelector('[data-slot="content"]')!);
			await expect.poll(() => log(view)).toBe("open bread");
			await expect.poll(() => find(view, "[aria-current]").textContent.trim()).toBe("Bread");
			expect(rows(view)[1]!.hasAttribute("data-current")).toBe(true);
			// The press moved the current row, and the button people pressed is still there with focus.
			expect(document.activeElement).toBe(button);
			await userEvent.click(view.getByRole("button", { name: "Remove Milk" }));
			await expect.poll(() => log(view)).toBe("remove milk");
			expect(find(view, "[aria-current]").textContent.trim()).toBe("Bread");
		},
	);

	it("list/row-press leaves a control in any slot above the row's link", async () => {
		const view = await mountScenario(ListCase, "slots");
		for (const id of ["in-media", "in-description", "in-meta", "in-actions"]) {
			expect(onTop(find(view, `#${id}`), 0.5, 0.5)?.id, id).toBe(id);
		}
	});

	it("list/router-links stretches the page's own link or button over the row", async () => {
		for (const [scenario, control] of [
			["router", "[data-router]"],
			["buttons", '[data-slot="label"] button'],
		] as const) {
			const view = await mountScenario(ListCase, scenario);
			for (const [index, row] of rows(view).entries()) {
				const own = all(view, control)[index]!;
				// Past the row's round corners, which aren't part of it, however narrow the font makes the row.
				expect(onTop(row, 0.1, 0.05)).toBe(own);
				expect(onTop(row, scenario === "router" ? 0.9 : 0.5, 0.95)).toBe(own);
			}
			expect(all(view, '[data-slot="link"]')).toEqual([]);
			await view.unmount();
		}
	});

	it(
		"list/keyboard reaches each row's link or button, then its actions, with Tab",
		interactive,
		async () => {
			const name = () =>
				document.activeElement!.getAttribute("aria-label") ??
				document.activeElement!.textContent.trim();
			for (const [scenario, names] of [
				["links", ["Ada Lovelace", "Message Ada Lovelace", "Remove Ada Lovelace", "Alan Turing"]],
				["buttons", ["Milk", "Remove Milk", "Bread", "Remove Bread"]],
			] as const) {
				const view = await mountScenario(ListCase, scenario);
				find(view, '[data-slot="label"] :is(a, button)').focus();
				const reached = [name()];
				while (reached.length < names.length) {
					await userEvent.keyboard("{Tab}");
					reached.push(name());
				}
				expect(reached).toEqual(names);
				// The arrows are the page's, to scroll with.
				const before = document.activeElement;
				await userEvent.keyboard("{ArrowUp}{ArrowDown}{Home}{End}");
				expect(document.activeElement).toBe(before);
				await view.unmount();
			}
			const view = await mountScenario(ListCase, "buttons");
			find(view, '[data-slot="label"] button').focus();
			await userEvent.keyboard("{Tab}{Tab}{Enter}");
			await expect.poll(() => log(view)).toBe("open bread");
			await userEvent.keyboard("{Tab}{ }");
			await expect.poll(() => log(view)).toBe("remove bread");
		},
	);

	it("list/focus-visible draws the ring around the whole row", interactive, async () => {
		const view = await mountScenario(ListCase, "links");
		const link = find(view, 'a[href="#ada"]');
		link.focus();
		await userEvent.keyboard("{Tab}{Shift>}{Tab}{/Shift}");
		expect(document.activeElement).toBe(link);
		const ring = getComputedStyle(link, "::after");
		expect(ring.outlineStyle).toBe("solid");
		expect(ring.outlineWidth).toBe("2px");
		expect(Number.parseFloat(ring.width)).toBeCloseTo(rows(view)[0]!.clientWidth, 0);
	});

	it("list/fits-screen fits an 80-character word, a picture and two actions in 320px", async () => {
		await page.viewport(320, 800);
		try {
			await expect.poll(() => window.innerWidth).toBe(320);
			const view = await mountScenario(ListCase, "long");
			// The harness shrinks its container to what's in it, so give it the page's width first.
			Object.assign(view.container.style, { display: "block", width: "auto" });
			expect(view.container.getBoundingClientRect().width).toBeLessThanOrEqual(320);
			expect(find(view, '[data-slot="link"]').textContent.trim()).toHaveLength(80);
			expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
			expect(list(view).scrollWidth).toBeLessThanOrEqual(list(view).clientWidth);
			const picture = find(view, "[data-picture]").getBoundingClientRect();
			expect([picture.width, picture.height]).toEqual([40, 40]);
			const targets = all(view, ".list button");
			expect(targets).toHaveLength(2);
			for (const target of [...targets, rows(view)[0]!]) {
				const box = target.getBoundingClientRect();
				expect(box.width).toBeGreaterThanOrEqual(24);
				expect(box.height).toBeGreaterThanOrEqual(24);
				expect(box.right).toBeLessThanOrEqual(320);
			}
			await view.unmount();
		} finally {
			await page.viewport(1024, 768);
		}
	});
});
