import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import EmptyStateBaseCase from "./EmptyStateBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const noHeading = /\[IEmptyState\] has no heading/;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Longer than a message waits for a region that was just added. */
const SETTLED = 150;

// Each message stays in the page's live region for 5 seconds, so every test starts with it empty.
afterEach(async () => {
	await pause(SETTLED);
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

type Page = Pick<View, "container">;
const headings = (view: Page) => [
	...view.container.querySelectorAll<HTMLElement>('[data-slot="heading"]'),
];
const root = (view: Page) =>
	view.container.querySelector<HTMLElement>('[data-slot="content"]')!.parentElement!;
const parts = (view: Page) =>
	[...root(view).querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"));
/** What the polite live region holds, one entry for each message. */
const heard = () =>
	[...(document.querySelector("[data-inkline-announcer]")?.children ?? [])].map(
		(message) => message.textContent,
	);
const press = (view: View, name: string) =>
	userEvent.click(view.getByRole("button", { name, exact: true }));

describeTargets("empty-state/empty-state-base", () => {
	it("empty-state/deterministic-dom renders the same on every target, with no ids", async () => {
		for (const scenario of ["full", "bare", "text", "levels"]) {
			const view = await mountScenario(EmptyStateBaseCase, scenario);
			await view.expectParity(scenario);
			expect(root(view).querySelectorAll("[id]")).toHaveLength(0);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	// Not on Astro, which has no live region.
	it(
		"empty-state/deterministic-dom renders the same with a live region beside it",
		interactive,
		async () => {
			const view = await mountScenario(EmptyStateBaseCase, "announced");
			await expect.poll(heard).toEqual(["No projects match. Check the spelling."]);
			await view.expectParity("announced");
			await expect.element(view.locator).toHaveNoAxeViolations();
		},
	);

	it("empty-state/slots and empty-state/reading-order render only the parts it's given, in order", async () => {
		const expected = {
			full: ["media", "content", "heading", "body", "actions"],
			text: ["content", "heading", "body"],
			bare: ["content", "heading"],
		};
		for (const [scenario, names] of Object.entries(expected)) {
			const view = await mountScenario(EmptyStateBaseCase, scenario);
			expect(parts(view), scenario).toEqual(names);
			await view.unmount();
		}
	});

	it("empty-state/heading-element has a paragraph for a heading, until it's given a level", async () => {
		const view = await mountScenario(EmptyStateBaseCase, "bare");
		expect(headings(view).map((heading) => heading.localName)).toEqual(["p"]);
		await view.unmount();
		const levels = await mountScenario(EmptyStateBaseCase, "levels");
		expect(headings(levels).map((heading) => heading.localName)).toEqual([
			"h2",
			"h3",
			"h4",
			"h5",
			"h6",
		]);
	});

	it("empty-state/picture-hidden keeps the picture from screen readers, even one with an alt", async () => {
		const view = await mountScenario(EmptyStateBaseCase, "full");
		expect(root(view).querySelector("img")!.closest('[aria-hidden="true"]')).toBe(
			root(view).querySelector('[data-slot="media"]'),
		);
		await expect.element(view.locator).toHaveAriaTree(`
- button "Reach"
- heading "No projects yet" [level=2]
- paragraph: Projects hold your team's work.
- button "Add project"
`);
	});

	it("empty-state/quiet-by-default has no live role", async () => {
		const view = await mountScenario(EmptyStateBaseCase, "full");
		expect(view.container.querySelector("[role], [aria-live]")).toBeNull();
	});

	it("empty-state/quiet-by-default says nothing as it appears", interactive, async () => {
		const view = await mount(EmptyStateBaseCase, { props: { scenario: "later", kind: "quiet" } });
		await press(view, "Search");
		await expect.poll(() => headings(view)).toHaveLength(1);
		await pause(SETTLED);
		expect(heard()).toEqual([]);
	});

	it(
		"empty-state/announce-polite says its heading and its text once, and never its actions",
		interactive,
		async () => {
			const view = await mount(EmptyStateBaseCase, { props: { scenario: "later" } });
			await press(view, "Search");
			await expect.poll(heard).toEqual(["No projects match. Check the spelling."]);
			expect(view.container.querySelector("[role], [aria-live]")).toBeNull();
			// New words in one that's showing aren't said: they need a new key.
			await press(view, "Rename");
			await expect.poll(() => headings(view)[0]!.textContent).toBe("No people match");
			await pause(SETTLED);
			expect(heard()).toHaveLength(1);
		},
	);

	it(
		"empty-state/announce-polite says a second one with a new key, and frees the region as it leaves",
		interactive,
		async () => {
			const view = await mount(EmptyStateBaseCase, { props: { scenario: "later" } });
			const message = "No projects match. Check the spelling.";
			await press(view, "Search");
			await expect.poll(heard).toEqual([message]);
			await press(view, "Search");
			await expect.poll(heard).toContain(message);
			await expect.poll(() => headings(view)).toHaveLength(1);
			await press(view, "Clear");
			await expect.poll(() => document.querySelector("[data-inkline-announcer]")).toBeNull();
		},
	);

	it("empty-state/no-focus leaves focus where it was as it appears", interactive, async () => {
		for (const kind of ["polite", "quiet"] as const) {
			const view = await mount(EmptyStateBaseCase, { props: { scenario: "later", kind } });
			const button = view.container.querySelector("button")!;
			button.focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => headings(view)).toHaveLength(1);
			await pause(SETTLED);
			expect(document.activeElement).toBe(button);
			await view.unmount();
		}
	});

	it("empty-state/takes-focus has a heading a script can focus, which Tab skips", async () => {
		const view = await mountScenario(EmptyStateBaseCase, "full");
		const [reach, add] = view.container.querySelectorAll("button");
		reach!.focus();
		await userEvent.tab();
		expect(document.activeElement).toBe(add);
		headings(view)[0]!.focus();
		expect(document.activeElement).toBe(headings(view)[0]);
		await userEvent.tab();
		expect(document.activeElement).toBe(add);
	});

	it("empty-state/root-element puts attributes and classes on its root", async () => {
		const view = await mountScenario(EmptyStateBaseCase, "full");
		expect(root(view).id).toBe("mine");
		expect(root(view).lang).toBe("en");
		expect([...root(view).classList]).toEqual(["mine"]);
	});

	it("empty-state/root-element puts refs and listeners on its root", interactive, async () => {
		const view = await mountScenario(EmptyStateBaseCase, "full");
		await press(view, "Reach");
		await expect.poll(() => root(view).classList.contains("reached")).toBe(true);
		// A listener for copying, since a click handler on the root is what the standard rules out.
		headings(view)[0]!.dispatchEvent(new Event("copy", { bubbles: true }));
		await expect.poll(() => view.emitted("copy")).toHaveLength(1);
	});

	it(
		"empty-state/dev-warnings warns in development about an empty heading, and says nothing",
		interactive,
		async () => {
			allowConsole(noHeading, "The case renders an empty heading on purpose.");
			await mount(EmptyStateBaseCase, { props: { scenario: "empty" } });
			await expect
				.poll(() => capturedConsole().filter((entry) => noHeading.test(entry.message)))
				.toHaveLength(1);
			await pause(SETTLED);
			expect(heard()).toEqual([]);
		},
	);
});
