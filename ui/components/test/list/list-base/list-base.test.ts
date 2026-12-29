import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import type { ListSlotItem } from "../../../src/components/list/types.ts";
import ListCase from "../list/ListCase.uf.tsx";
import type { Person } from "../people";
import ListBaseCase from "./ListBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const list = (view: Page) => view.container.querySelector<HTMLElement>('[role="list"]')!;
const rows = (view: Page) => [...list(view).children] as Array<HTMLElement>;
const names = (view: Page) =>
	rows(view).map((row) => row.querySelector('[data-slot="label"]')!.textContent.trim());
const link = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`a[href="#${id}"]`)!;
const button = (view: Page, name: string) =>
	view.container.querySelector<HTMLElement>(`[aria-label="${name}"]`)!;
/** Makes one of the page's changes, with focus left where it is, as a refetch or a message from elsewhere does. */
const change = (view: Page, name: "Refetch" | "Add" | "Move" | "Remove" | "Reach") =>
	[...view.container.querySelectorAll("button")]
		.find((other) => other.textContent.trim() === name && !other.ariaLabel)!
		.click();
type Outline = [string, Array<string | null>, string | Array<Outline>];
/** A row's elements, with what each one is and says, and none of what a framework adds. */
const outline = (row: Element): Outline => [
	row.localName,
	["data-slot", "data-current", "href", "aria-current", "aria-label", "aria-hidden"].map((name) =>
		row.getAttribute(name),
	),
	row.childElementCount > 0 ? [...row.children].map(outline) : row.textContent.trim(),
];

describeTargets("list/list-base", () => {
	it("list/deterministic-dom renders the same on every target", async () => {
		for (const scenario of ["links", "plain", "item"]) {
			const view = await mountScenario(ListBaseCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("draws the same rows as the styled one", async () => {
		for (const scenario of ["links", "plain"]) {
			const base = await mountScenario(ListBaseCase, scenario);
			const headless = rows(base).map(outline);
			const root = list(base).localName;
			await base.unmount();
			const view = await mountScenario(ListCase, scenario);
			expect(rows(view).map(outline)).toEqual(headless);
			expect(list(view).localName).toBe(root);
			await view.unmount();
		}
	});

	it("list/typed gives a slot the app's own row, with its fields and no others", () => {
		const initials: keyof ListSlotItem<Person> = "initials";
		// @ts-expect-error -- A row of the app's own has no such field.
		const nope: keyof ListSlotItem<Person> = "nope";
		// @ts-expect-error -- Nor has one with only what every row has.
		const plain: keyof ListSlotItem<{ id: string; label: string }> = "nope";
		expect([initials, nope, plain]).toHaveLength(3);
	});

	it("list/slots hands the `item` slot the row, in place of its parts", async () => {
		const view = await mountScenario(ListBaseCase, "item");
		expect(rows(view).map((row) => row.textContent.trim())).toEqual(["AL", "AT", "GH"]);
		expect(list(view).querySelectorAll('[data-slot="content"]')).toHaveLength(0);
	});

	it(
		"list/root-element puts attributes, listeners and a ref on the list",
		interactive,
		async () => {
			const view = await mount(ListBaseCase, { props: { scenario: "changing" } });
			expect(list(view).id).toBe("mine");
			expect(list(view).lang).toBe("en");
			expect(list(view).dataset.page).toBe("members");
			expect(list(view).classList.contains("mine")).toBe(true);
			button(view, "Message Ada Lovelace").dispatchEvent(new Event("copy", { bubbles: true }));
			await expect.poll(() => view.container.querySelector("output")!.textContent).toBe("1");
			change(view, "Reach");
			expect(list(view).classList.contains("reached")).toBe(true);
		},
	);

	it(
		"list/stable-rows keeps every row's element, and focus, as a row is added and the current one moves",
		interactive,
		async () => {
			const view = await mount(ListBaseCase, { props: { scenario: "changing" } });
			const before = rows(view);
			const focused = link(view, "alan");
			focused.focus();
			change(view, "Add");
			await expect.poll(() => names(view)[0]).toBe("New");
			expect(rows(view).slice(1)).toEqual(before);
			expect(document.activeElement).toBe(focused);
			change(view, "Move");
			await expect.poll(() => link(view, "grace").getAttribute("aria-current")).toBe("page");
			expect(link(view, "ada").hasAttribute("aria-current")).toBe(false);
			expect(rows(view).slice(1)).toEqual(before);
			expect(document.activeElement).toBe(focused);
		},
	);

	it(
		"list/stable-rows keeps every row's element, and focus, with new objects for the same rows",
		interactive,
		async () => {
			const view = await mount(ListBaseCase, { props: { scenario: "changing" } });
			const before = rows(view);
			const refetched = () =>
				rows(view).every(
					(row) => row.querySelector('[data-slot="meta"]')?.textContent === "Refetched",
				);
			link(view, "alan").focus();
			change(view, "Refetch");
			await expect.poll(refetched).toBe(true);
			await expect.poll(() => document.activeElement).toBe(link(view, "alan"));
			expect(rows(view)).toEqual(before);
			// The second action of a row, twice, so what it follows is still right after the first time.
			for (const _ of [1, 2]) {
				button(view, "Remove Grace Hopper").focus();
				change(view, "Refetch");
				await new Promise((resolve) => setTimeout(resolve, 50));
				expect(document.activeElement).toBe(button(view, "Remove Grace Hopper"));
			}
			// A row added first moves the others down, and focus stays with its row.
			change(view, "Add");
			change(view, "Refetch");
			await expect.poll(() => names(view)[0]).toBe("New");
			await expect.poll(refetched).toBe(true);
			await expect.poll(() => document.activeElement).toBe(button(view, "Remove Grace Hopper"));
		},
	);

	it(
		"list/stable-rows leaves focus alone when it isn't in a row, or its row is gone",
		interactive,
		async () => {
			const view = await mount(ListBaseCase, { props: { scenario: "changing" } });
			link(view, "alan").focus();
			// The page's to handle, since only the page knows what comes next.
			change(view, "Remove");
			await expect.poll(() => names(view)).toEqual(["Ada Lovelace", "Grace Hopper"]);
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(list(view).contains(document.activeElement)).toBe(false);
			// People who moved on keep their place.
			link(view, "ada").focus();
			const search = button(view, "Search") as HTMLInputElement;
			search.focus();
			change(view, "Refetch");
			await expect
				.poll(() => rows(view)[0]!.querySelector('[data-slot="meta"]')!.textContent)
				.toBe("Refetched");
			expect(document.activeElement).toBe(search);
			// So does someone who let go of the list, with focus nowhere.
			link(view, "ada").focus();
			link(view, "ada").blur();
			await new Promise((resolve) => setTimeout(resolve, 50));
			change(view, "Add");
			await expect.poll(() => names(view)[0]).toBe("New");
			expect(document.activeElement).toBe(document.body);
		},
	);
});
