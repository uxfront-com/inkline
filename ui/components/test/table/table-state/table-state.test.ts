import { describeTargets, it, mount } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import { narrow } from "../narrow";
import TableStateCase from "./TableStateCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));
/** Long enough for a message that shouldn't be there: one waits up to 100 ms for a new region. */
const SETTLED = 200;

// Each message stays in the page's live region for 5 seconds, so every test starts with it empty.
afterEach(async () => {
	await wait(SETTLED);
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

const heard = () =>
	[...(document.querySelector("[data-inkline-announcer]")?.children ?? [])].map(
		(message) => message.textContent,
	);
const button = (view: View, name: string) =>
	[...view.container.querySelectorAll("button")].find((each) => each.textContent.trim() === name)!;
const tableOf = (view: View) => view.container.querySelector("table")!;
const names = (view: View) =>
	[...view.container.querySelectorAll('[data-slot="name"]')].map((name) => name.textContent.trim());
/** Presses one of the page's buttons with a real click, which takes focus. */
const press = (view: View, name: string) => userEvent.click(button(view, name));
/** Runs what a button does, with focus left where it is, like an answer from a server. */
const run = (view: View, name: string) => button(view, name).click();

describeTargets("table/table-state", () => {
	it("renders the same on every target", async () => {
		const view = await mount(TableStateCase);
		await narrow(view);
		await view.expectParity("start");
		await expect(view.container).toHaveNoAxeViolations();
	});

	it(
		"table/empty: a filter that empties the table is announced, and so are the rows that come back",
		interactive,
		async () => {
			const view = await mount(TableStateCase);
			await press(view, "Filter");
			await expect.poll(heard).toEqual(["Nothing to show"]);
			expect(view.container.querySelectorAll('[data-slot="column"]')).toHaveLength(2);
			await press(view, "Clear");
			await expect.poll(heard).toEqual(["Nothing to show", "2 rows"]);
		},
	);

	it(
		"table/loading: says when loading starts and ends, with the rows kept",
		interactive,
		async () => {
			const view = await mount(TableStateCase);
			const root = view.container.querySelector(".table")!;
			await press(view, "Load");
			await expect.poll(heard).toEqual(["Loading"]);
			expect(root.hasAttribute("data-loading")).toBe(true);
			expect(names(view)).toEqual(["Ada", "Alan"]);
			await press(view, "End");
			await expect.poll(heard).toEqual(["Loading", "2 rows"]);
			expect(root.hasAttribute("data-loading")).toBe(false);
		},
	);

	it(
		"table/error and table/keeps-rows: a retry that fails again is said again, and the rows stay",
		interactive,
		async () => {
			const view = await mount(TableStateCase);
			const message = () =>
				view.container.querySelector('[data-slot="message"]')?.getAttribute("data-state");
			await press(view, "Fail");
			await expect.poll(heard).toEqual(["Couldn't load"]);
			expect(message()).toBe("error");
			expect(names(view)).toEqual(["Ada", "Alan"]);
			// The error is still set while it loads, and isn't shown.
			await press(view, "Load");
			await expect.poll(heard).toEqual(["Couldn't load", "Loading"]);
			expect(message()).toBeUndefined();
			await press(view, "End");
			await expect.poll(heard).toEqual(["Couldn't load", "Loading", "Couldn't load"]);
			expect(message()).toBe("error");
			// Different words with no loading between them are news too.
			await press(view, "Fail otherwise");
			await expect
				.poll(heard)
				.toEqual(["Couldn't load", "Loading", "Couldn't load", "You're offline"]);
			await press(view, "Succeed");
			await expect.poll(heard).toHaveLength(5);
			expect(heard().at(-1)).toBe("2 rows");
		},
	);

	it("says nothing when only some of the rows change", interactive, async () => {
		const view = await mount(TableStateCase);
		await press(view, "Drop Ada");
		await expect.poll(() => names(view)).toEqual(["Alan"]);
		await wait(SETTLED);
		expect(heard()).toEqual([]);
	});

	it(
		"table/sort-announced: a sort that loads is said once its rows are there, and not before",
		interactive,
		async () => {
			const view = await mount(TableStateCase);
			await press(view, "Sort, then load");
			await expect.poll(heard).toEqual(["Loading"]);
			await wait(SETTLED);
			expect(heard()).toEqual(["Loading"]);
			await press(view, "End");
			await expect.poll(heard).toEqual(["Loading", "Sorted by Name, ascending"]);
		},
	);

	it(
		"table/sort-announced: a sort that fails, then loads, is still said",
		interactive,
		async () => {
			const view = await mount(TableStateCase);
			await press(view, "Sort, then load");
			await expect.poll(heard).toEqual(["Loading"]);
			await press(view, "Fail");
			await expect.poll(heard).toEqual(["Loading", "Couldn't load"]);
			await press(view, "Try again");
			await expect.poll(heard).toEqual(["Loading", "Couldn't load", "Loading"]);
			await press(view, "Succeed");
			await expect.poll(heard).toHaveLength(4);
			expect(heard().at(-1)).toBe("Sorted by Name, ascending");
		},
	);

	it(
		"table/sort-announced: a sort the page takes back after a failure is never said",
		interactive,
		async () => {
			const view = await mount(TableStateCase);
			await press(view, "Sort, then load");
			await expect.poll(heard).toEqual(["Loading"]);
			await press(view, "Fail");
			await expect.poll(heard).toEqual(["Loading", "Couldn't load"]);
			await press(view, "Sort back");
			await wait(SETTLED);
			await press(view, "Succeed");
			await expect.poll(heard).toEqual(["Loading", "Couldn't load", "2 rows"]);
			// The same sort again is news.
			await press(view, "Sort");
			await expect.poll(heard).toHaveLength(4);
			expect(heard().at(-1)).toBe("Sorted by Name, ascending");
		},
	);

	it(
		"table/focus-after-removal: focus moves to the table when Try again goes",
		interactive,
		async () => {
			const view = await mount(TableStateCase);
			await press(view, "Fail");
			button(view, "Try again").focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => document.activeElement).toBe(tableOf(view));
			// It isn't a tab stop once people leave it.
			await userEvent.tab();
			expect(document.activeElement).not.toBe(tableOf(view));
			expect(tableOf(view).hasAttribute("tabindex")).toBe(false);
		},
	);

	it(
		"table/focus-after-removal: focus moves to the table when a row goes, and when only its button does",
		interactive,
		async () => {
			const view = await mount(TableStateCase);
			button(view, "Edit Ada").focus();
			run(view, "Drop Ada");
			await expect.poll(() => document.activeElement).toBe(tableOf(view));
			run(view, "Clear");
			await expect.poll(() => names(view)).toEqual(["Ada", "Alan"]);
			button(view, "Edit Ada").focus();
			run(view, "Lock Ada");
			await expect.poll(() => document.activeElement).toBe(tableOf(view));
		},
	);

	it(
		"table/focus-after-removal: focus stays where the page put it, or where people went",
		interactive,
		async () => {
			const view = await mount(TableStateCase);
			const search = view.container.querySelector("input")!;
			for (const move of ["Drop Ada, then search", "Search once Ada goes"]) {
				button(view, "Edit Ada").focus();
				run(view, move);
				await expect.poll(() => names(view)).toEqual(["Alan"]);
				await wait(SETTLED);
				expect(document.activeElement, move).toBe(search);
				run(view, "Clear");
				await expect.poll(() => names(view)).toEqual(["Ada", "Alan"]);
			}
			// People leave the row, and then it goes.
			button(view, "Edit Ada").focus();
			button(view, "Edit Ada").blur();
			await wait(50);
			run(view, "Drop Ada");
			await expect.poll(() => names(view)).toEqual(["Alan"]);
			await wait(SETTLED);
			expect(document.activeElement).toBe(document.body);
			// Another row that goes takes nobody's focus.
			run(view, "Clear");
			await expect.poll(() => names(view)).toEqual(["Ada", "Alan"]);
			button(view, "Edit Alan").focus();
			run(view, "Drop Ada");
			await expect.poll(() => names(view)).toEqual(["Alan"]);
			await wait(SETTLED);
			if (view.target === "solid") {
				// A known gap: the page's new list has a new object for Alan, and Solid calls a slot again when
				// one of its props changes, which renders a new button. The table then takes the focus.
				// Unframework's Solid output would need to pass the slot's props as getters. This fails
				// once it does, so the gap can be closed.
				expect(document.activeElement).toBe(tableOf(view));
			} else {
				expect(document.activeElement).toBe(button(view, "Edit Alan"));
			}
		},
	);
});
