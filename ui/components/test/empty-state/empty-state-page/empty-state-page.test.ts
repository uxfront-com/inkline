import { describeTargets, it, mount } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterEach, beforeEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import EmptyStateFocus from "../../../src/components/empty-state/examples/EmptyStateFocus.example.uf.tsx";
import EmptyStateSearch from "../../../src/components/empty-state/examples/EmptyStateSearch.example.uf.tsx";
import EmptyStateTable from "../../../src/components/empty-state/examples/EmptyStateTable.example.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Longer than a message waits for a region that was just added. */
const SETTLED = 200;

// Every message the page's live regions were given in a test. A region leaves with the last component
// that uses it, and takes its messages along, so they're noted as they arrive.
let messages: Array<string> = [];
const heard = () => messages;
const listener = new MutationObserver((changes) => {
	for (const { target, addedNodes } of changes) {
		if (!(target as Element).matches("[data-inkline-announcer]")) {
			continue;
		}
		messages.push(...[...addedNodes].map((message) => message.textContent ?? ""));
	}
});
beforeEach(() => {
	messages = [];
	listener.observe(document.body, { childList: true, subtree: true });
});
afterEach(async () => {
	await pause(SETTLED);
	listener.disconnect();
});

type Page = Pick<View, "container">;
const field = (view: Page) => view.container.querySelector("input")!;
const emptyHeading = (view: Page) =>
	view.container.querySelector<HTMLElement>('.empty-state [data-slot="heading"]');
const button = (view: Page, name: string) =>
	[...view.container.querySelectorAll("button")].find((element) =>
		[element.getAttribute("aria-label"), element.textContent.trim()].includes(name),
	)!;
/** Presses a button the way a keyboard does. */
async function press(view: Page, name: string) {
	button(view, name).focus();
	await userEvent.keyboard("{Enter}");
}
/** Every text `element` is given from now on. */
function textsOf(element: Element) {
	const texts: Array<string> = [];
	new MutationObserver(() => texts.push(element.textContent)).observe(element, {
		childList: true,
		characterData: true,
		subtree: true,
	});
	return texts;
}

describeTargets("empty-state/empty-state-page", () => {
	it(
		"empty-state/announced-once says each search that finds nothing once, with focus still in the field",
		interactive,
		async () => {
			const view = await mount(EmptyStateSearch);
			for (const [index, words] of ["xyz", "abc", "abc"].entries()) {
				await userEvent.fill(field(view), words);
				await userEvent.keyboard("{Enter}");
				await expect.poll(() => heard().length).toBe(index + 1);
				await pause(SETTLED);
				expect(heard()).toHaveLength(index + 1);
				expect(heard().at(-1)).toBe(
					`No projects match “${words}”. Check the spelling, or try fewer words.`,
				);
				expect(view.container.querySelector('[role="status"]')!.textContent).toBe("");
				expect(document.activeElement).toBe(field(view));
			}
		},
	);

	it(
		"empty-state/focus-after-action goes back to the search field, and the count is written once",
		interactive,
		async () => {
			const view = await mount(EmptyStateSearch);
			await userEvent.fill(field(view), "xyz");
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => emptyHeading(view)).not.toBeNull();
			const counts = textsOf(view.container.querySelector('[role="status"]')!);
			await press(view, "Clear search");
			await expect.poll(() => emptyHeading(view)).toBeNull();
			await pause(SETTLED);
			expect(document.activeElement).toBe(field(view));
			expect(field(view).value).toBe("");
			expect(counts).toEqual(["4 projects"]);
		},
	);

	it(
		"empty-state/announced-once says a Table filtered down to no rows once",
		interactive,
		async () => {
			const view = await mount(EmptyStateTable);
			const visible = () => view.container.querySelector("p")!.textContent;
			await press(view, "Clear filter");
			await expect.poll(heard).toEqual(["3 people"]);
			// The button went with the empty state, so the Table takes the focus.
			expect(document.activeElement).toBe(view.container.querySelector("table"));
			await userEvent.fill(field(view), "xyz");
			await expect.poll(heard).toEqual(["3 people", "No one matches"]);
			await pause(SETTLED);
			expect(heard()).toHaveLength(2);
			expect(visible()).toBe("0 people");
			expect(emptyHeading(view)!.textContent).toBe("No one matches");
			expect(document.activeElement).toBe(field(view));
			await userEvent.fill(field(view), "ada");
			await expect.poll(heard).toEqual(["3 people", "No one matches", "1 person"]);
			expect(visible()).toBe("1 person");
		},
	);

	it(
		"empty-state/focus-after-action moves focus to the project its action added",
		interactive,
		async () => {
			const view = await mount(EmptyStateFocus);
			await press(view, "Add project");
			await expect.poll(() => document.activeElement?.textContent.trim()).toBe("Project 1");
			expect(document.activeElement!.localName).toBe("a");
			expect(emptyHeading(view)).toBeNull();
		},
	);

	it(
		"empty-state/focus-after-last moves focus to the heading once the last project is deleted",
		interactive,
		async () => {
			const view = await mount(EmptyStateFocus);
			await press(view, "Add project");
			await expect.poll(() => document.activeElement?.localName).toBe("a");
			await press(view, "Add project");
			await expect.poll(() => document.activeElement?.textContent.trim()).toBe("Project 2");
			// With one left, focus goes to the list's own heading.
			await press(view, "Delete Project 1");
			await expect.poll(() => document.activeElement?.textContent.trim()).toBe("Your projects");
			await press(view, "Delete Project 2");
			await expect.poll(() => emptyHeading(view)).not.toBeNull();
			await expect.poll(() => document.activeElement).toBe(emptyHeading(view));
			expect(emptyHeading(view)!.localName).toBe("h3");
			// Focus reads it, so nothing else says it.
			await pause(SETTLED);
			expect(heard()).toEqual([]);
			await userEvent.tab();
			expect(document.activeElement).toBe(button(view, "Add project"));
		},
	);
});
