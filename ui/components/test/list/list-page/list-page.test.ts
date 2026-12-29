import { describeTargets, it, mount } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import ListButtons from "../../../src/components/list/examples/ListButtons.example.uf.tsx";
import ListMore from "../../../src/components/list/examples/ListMore.example.uf.tsx";
import ListRemoval from "../../../src/components/list/examples/ListRemoval.example.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
/** Longer than the example's pretend server takes. */
const LOADED = { timeout: 3000 };

type Page = Pick<View, "container">;
const button = (view: Page, name: string) =>
	[...view.container.querySelectorAll("button")].find((element) =>
		[element.getAttribute("aria-label"), element.textContent.trim()].includes(name),
	);
const rows = (view: Page) => [...view.container.querySelectorAll(".list > li")];
const status = (view: Page) => view.container.querySelector('[role="status"]')!;
const focused = () => document.activeElement!.textContent.trim();
/** Every text `element` is given from now on, once each time it changes. */
function textsOf(element: Element) {
	const texts: Array<string> = [];
	new MutationObserver(() => texts.push(element.textContent.trim())).observe(element, {
		childList: true,
		characterData: true,
		subtree: true,
	});
	return texts;
}

describeTargets("list/list-page", () => {
	it(
		"list/load-more-focus moves focus to the first new row, twice in a row",
		interactive,
		async () => {
			const view = await mount(ListMore);
			const before = rows(view);
			button(view, "Load more")!.focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(focused, LOADED).toBe("Engine.svg");
			expect(document.activeElement!.localName).toBe("a");
			expect(rows(view)).toHaveLength(6);
			expect(rows(view).slice(0, 3)).toEqual(before);
			// The next `Tab`s go through the new rows, and then to the button again.
			await userEvent.keyboard("{Tab}{Tab}{Tab}{Enter}");
			await expect.poll(focused, LOADED).toBe("Notes.md");
			expect(rows(view)).toHaveLength(8);
			expect(button(view, "Load more")).toBeUndefined();
		},
	);

	it(
		"list/load-more-announced says how many rows there are once for each load",
		interactive,
		async () => {
			const view = await mount(ListMore);
			const region = status(view);
			expect(region.textContent.trim()).toBe("3 of 8 files");
			const said = textsOf(region);
			for (const count of ["6 of 8 files", "8 of 8 files"]) {
				button(view, "Load more")!.focus();
				await userEvent.keyboard("{Enter}");
				await expect.poll(() => said.at(-1), LOADED).toBe(count);
			}
			await new Promise((resolve) => setTimeout(resolve, 200));
			expect(said).toEqual(["6 of 8 files", "8 of 8 files"]);
			expect(status(view)).toBe(region);
		},
	);

	it(
		"list/load-more-focus leaves people who moved on during the load where they are",
		interactive,
		async () => {
			const view = await mount(ListMore);
			const search = document.createElement("input");
			search.setAttribute("aria-label", "Search");
			view.container.append(search);
			button(view, "Load more")!.focus();
			await userEvent.keyboard("{Enter}");
			search.focus();
			await userEvent.keyboard("bud");
			await expect.poll(() => rows(view).length, LOADED).toBe(6);
			await userEvent.keyboard("get");
			expect(document.activeElement).toBe(search);
			expect(search.value).toBe("budget");
			search.remove();
		},
	);

	it(
		"list/focus-after-removal goes to the next row, the previous one after the last, then the empty state",
		interactive,
		async () => {
			const view = await mount(ListRemoval);
			const name = () => document.activeElement!.getAttribute("aria-label");
			button(view, "Remove Ada Lovelace")!.focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(name).toBe("Remove Alan Turing");
			await userEvent.keyboard("{Tab}{Enter}");
			await expect.poll(() => rows(view).length).toBe(1);
			await expect.poll(name).toBe("Remove Alan Turing");
			await userEvent.keyboard("{Enter}");
			await expect.poll(focused).toBe("No reviewers yet");
			expect(document.activeElement!.localName).toBe("h3");
			expect(rows(view)).toEqual([]);
		},
	);

	it("list/stable-rows keeps focus on the button that opens a message", interactive, async () => {
		const view = await mount(ListButtons);
		const second = button(view, "Alan Turing")!;
		second.focus();
		await userEvent.keyboard("{Enter}");
		await expect
			.poll(() => view.container.querySelector("section p")!.textContent)
			.toBe("Your review");
		expect(document.activeElement).toBe(second);
		expect(second.getAttribute("aria-current")).toBe("true");
		expect(view.container.querySelectorAll("[aria-current]")).toHaveLength(1);
	});
});
