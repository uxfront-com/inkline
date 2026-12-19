import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import TagGroupCase from "./TagGroupCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipes lay the group out and size its tags. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

// Each message stays in the page's live region for 5 seconds, so every test starts with it empty.
afterEach(async () => {
	// A message waits up to 100 ms for a region that has just arrived, so it lands before the next test.
	await new Promise((resolve) => setTimeout(resolve, 120));
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

type Page = Pick<View, "container">;
const group = (view: Page) => view.container.querySelector<HTMLElement>(".tag-group")!;
const list = (view: Page) => group(view).querySelector<HTMLElement>('[data-slot="list"]');
const items = (view: Page) => [...group(view).querySelectorAll<HTMLElement>('[data-slot="item"]')];
const removeButton = (view: Page, label: string) =>
	group(view).querySelector<HTMLElement>(`button[aria-label="Remove ${label}"]`)!;
const button = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`button#${id}`)!;
const region = () => document.querySelector<HTMLElement>("[data-inkline-announcer]");
const heard = () => region()?.textContent ?? "";

/** Cancels every click on a link, since the harness fails a test whose link navigates. */
function stayOnPage(view: Page) {
	view.container.addEventListener("click", (event) => {
		if ((event.target as Element).closest("a[href]")) {
			event.preventDefault();
		}
	});
}

describeTargets("tag-group/tag-group", () => {
	it("renders the same on every target", async () => {
		for (const scenario of [
			"removable",
			"links",
			"disabled",
			"readonly",
			"mixed",
			"empty",
			"labelledby",
			"named",
			"slots",
			"rest",
			"sizes",
		]) {
			const view = await mountScenario(TagGroupCase, scenario);
			await view.expectParity(scenario);
			expect(group(view).classList.contains("tag-group")).toBe(true);
			await view.unmount();
		}
	});

	it('"tag-group/uses-tag": each item holds the styled Tag, and the group sets none of its variables', async () => {
		const view = await mountScenario(TagGroupCase, "removable");
		// Angular puts the Tag in a host element of its own, so the item holds it rather than being it.
		for (const item of items(view)) {
			expect(item.querySelectorAll(".tag")).toHaveLength(1);
		}
		expect(group(view).getAttribute("style")).toBeNull();
		const tag = items(view)[0]!.querySelector(".tag")!;
		expect(tag.getAttribute("style")).toBeNull();
		// The Tag's own height at the group's size.
		expect(Math.round(tag.getBoundingClientRect().height)).toBe(24);
	});

	it('"tag-group/sizes": the group passes its size to every tag, which takes the Tag\'s height', async () => {
		const view = await mountScenario(TagGroupCase, "sizes");
		const groups = [...view.container.querySelectorAll<HTMLElement>(".tag-group")];
		expect(groups.map((each) => each.getAttribute("data-size"))).toEqual([
			"xs",
			"sm",
			"md",
			"lg",
			"xl",
		]);
		const heights = groups.map((each) =>
			Math.round(each.querySelector(".tag")!.getBoundingClientRect().height),
		);
		expect(heights).toEqual([18, 20, 24, 28, 32]);
		for (const each of groups) {
			for (const tag of each.querySelectorAll(".tag")) {
				expect(tag.getAttribute("data-size")).toBe(each.getAttribute("data-size"));
			}
		}
	});

	it('"tag-group/list": the tags are a <ul role="list"> with one <li> per tag', async () => {
		const view = await mountScenario(TagGroupCase, "removable");
		expect(list(view)!.localName).toBe("ul");
		expect(list(view)!.getAttribute("role")).toBe("list");
		expect(items(view).map((item) => item.localName)).toEqual(["li", "li", "li"]);
		expect(getComputedStyle(list(view)!).listStyleType).toBe("none");
		await expect.element(view.locator).toHaveAriaTree(`
- button "Before"
- list "Labels":
  - listitem:
    - text: Bug
    - button "Remove Bug"
  - listitem:
    - text: Docs
    - button "Remove Docs"
  - listitem:
    - text: Accessibility
    - button "Remove Accessibility"
- button "Reset"
- button "Drop"
`);
	});

	it('"tag-group/name": the list is named by label, or by a visible heading through ariaLabelledby', async () => {
		const view = await mountScenario(TagGroupCase, "removable");
		expect(list(view)!.getAttribute("aria-label")).toBe("Labels");
		await view.unmount();
		const labelled = await mountScenario(TagGroupCase, "labelledby");
		expect(list(labelled)!.getAttribute("aria-labelledby")).toBe("topics");
		expect(list(labelled)!.hasAttribute("aria-label")).toBe(false);
		await expect.element(labelled.getByRole("list", { name: "Topics" })).toBeVisible();
		await expect.element(labelled.locator).toHaveNoAxeViolations();
	});

	it(
		'"tag-group/tab-stops": each link and remove button is a stop in the tab order, in order, and arrows move nothing',
		interactive,
		async () => {
			const view = await mountScenario(TagGroupCase, "slots");
			stayOnPage(view);
			button(view, "before").focus();
			const stops: Array<string> = [];
			for (let index = 0; index < 4; index++) {
				await userEvent.tab();
				const active = document.activeElement!;
				stops.push(active.getAttribute("aria-label") ?? active.textContent?.trim() ?? "");
			}
			expect(stops).toEqual(["Bug", "Remove Bug", "Docs", "Remove Docs"]);
			await userEvent.keyboard("{ArrowLeft}");
			expect(document.activeElement?.getAttribute("aria-label")).toBe("Remove Docs");
			expect(group(view).querySelectorAll("[tabindex]")).toHaveLength(0);
		},
	);

	it(
		'"tag-group/focus-after-remove": focus goes to the next tag\'s remove button',
		interactive,
		async () => {
			const view = await mountScenario(TagGroupCase, "removable");
			removeButton(view, "Bug").focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => items(view)).toHaveLength(2);
			await expect.poll(() => document.activeElement).toBe(removeButton(view, "Docs"));
		},
	);

	it(
		'"tag-group/focus-after-remove": with no tag after it, focus goes to fallbackFocus',
		interactive,
		async () => {
			const view = await mount(TagGroupCase, { props: { scenario: "fallback" } });
			removeButton(view, "Accessibility").focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => items(view)).toHaveLength(2);
			await expect.poll(() => document.activeElement).toBe(button(view, "reset"));
		},
	);

	it(
		'"tag-group/focus-after-remove": without fallbackFocus, focus goes to the previous tag\'s remove button, then the empty state',
		interactive,
		async () => {
			const view = await mountScenario(TagGroupCase, "removable");
			removeButton(view, "Accessibility").focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => document.activeElement).toBe(removeButton(view, "Docs"));
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => document.activeElement).toBe(removeButton(view, "Bug"));
			await userEvent.keyboard("{Enter}");
			const empty = () => group(view).querySelector('[data-slot="empty"]');
			await expect.poll(empty).not.toBeNull();
			await expect.poll(() => document.activeElement).toBe(empty());
		},
	);

	it(
		'"tag-group/focus-after-remove": with only tags left that can\'t be removed, focus goes to the list, which takes tabindex only while it holds focus',
		interactive,
		async () => {
			const view = await mountScenario(TagGroupCase, "mixed");
			removeButton(view, "Bug").focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => document.activeElement).toBe(list(view));
			expect(list(view)!.getAttribute("tabindex")).toBe("-1");
			button(view, "before").focus();
			expect(list(view)!.hasAttribute("tabindex")).toBe(false);
		},
	);

	it(
		'"tag-group/focus-after-remove": a click moves focus too, and a tag dropped while focus is elsewhere leaves it there',
		interactive,
		async () => {
			const view = await mountScenario(TagGroupCase, "removable");
			await userEvent.click(removeButton(view, "Bug"));
			await expect.poll(() => document.activeElement).toBe(removeButton(view, "Docs"));
			await userEvent.click(button(view, "drop"));
			await expect.poll(() => items(view)).toHaveLength(1);
			expect(document.activeElement).toBe(button(view, "drop"));
		},
	);

	it(
		'"tag-group/focus-after-remove": a pressed tag the app drops later, with focus gone elsewhere, leaves focus where it is',
		interactive,
		async () => {
			const view = await mount(TagGroupCase, { props: { scenario: "removable", keep: true } });
			await userEvent.click(removeButton(view, "Bug"));
			expect(items(view)).toHaveLength(3);
			await userEvent.click(button(view, "drop"));
			await expect.poll(() => items(view)).toHaveLength(2);
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(document.activeElement).toBe(button(view, "drop"));
		},
	);

	it(
		'"tag-group/announce-removal": once a pressed tag has gone, the live region says so, and only for a press',
		interactive,
		async () => {
			const view = await mountScenario(TagGroupCase, "removable");
			removeButton(view, "Bug").focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(heard).toBe("Bug removed");
			expect(region()!.getAttribute("role")).toBe("status");
			region()!.replaceChildren();
			await userEvent.click(button(view, "drop"));
			await expect.poll(() => items(view)).toHaveLength(1);
			await new Promise((resolve) => setTimeout(resolve, 150));
			expect(heard()).toBe("");
		},
	);

	it(
		'"tag-group/announce-removal": removeLabel and removedLabel are templates, in any language',
		interactive,
		async () => {
			const view = await mountScenario(TagGroupCase, "named");
			await expect.element(view.getByRole("button", { name: "Bug entfernen" })).toBeVisible();
			await userEvent.click(view.getByRole("button", { name: "Bug entfernen" }));
			await expect.poll(heard).toBe("Bug entfernt");
		},
	);

	it("\"tag-group/empty-state\": with no tags, the empty state takes the list's place, and isn't a tab stop", async () => {
		const view = await mountScenario(TagGroupCase, "empty");
		expect(list(view)).toBeNull();
		const empty = group(view).querySelector<HTMLElement>('[data-slot="empty"]')!;
		expect(empty.localName).toBe("p");
		expect(empty.getAttribute("tabindex")).toBe("-1");
		expect(empty.textContent?.trim()).toBe("No tags");
	});

	it('"tag-group/no-selection": no tag can be selected', async () => {
		const view = await mountScenario(TagGroupCase, "removable");
		expect(
			group(view).querySelectorAll(
				'[aria-selected], [aria-pressed], [aria-checked], [role="grid"], [role="row"], [role="option"]',
			),
		).toHaveLength(0);
	});

	it(
		'"tag-group/controlled-removal": remove fires with the tag, and the group keeps it, moving no focus and announcing nothing',
		interactive,
		async () => {
			const view = await mount(TagGroupCase, { props: { scenario: "removable", keep: true } });
			const pressed = removeButton(view, "Docs");
			pressed.focus();
			await userEvent.keyboard("{Enter}");
			expect(view.emitted("remove")).toEqual([["docs"]]);
			await new Promise((resolve) => setTimeout(resolve, 150));
			expect(items(view)).toHaveLength(3);
			expect(document.activeElement).toBe(pressed);
			expect(heard()).toBe("");
		},
	);

	it('"tag-group/root-element": attributes land on the root, and the name on the list', async () => {
		const view = await mountScenario(TagGroupCase, "rest");
		expect(group(view).id).toBe("mine");
		expect(group(view).classList.contains("extra")).toBe(true);
		expect(group(view).getAttribute("data-test")).toBe("group");
		expect(group(view).hasAttribute("aria-label")).toBe(false);
		expect(group(view).firstElementChild).toBe(list(view));
		await view.unmount();
		const labelled = await mountScenario(TagGroupCase, "labelledby");
		expect(list(labelled)!.getAttribute("aria-describedby")).toBe("topics-hint");
		expect(group(labelled).hasAttribute("aria-labelledby")).toBe(false);
	});

	it('"tag-group/slots": tag and leading fill each Tag\'s slots, empty fills the empty state, and every remove button keeps its name', async () => {
		const view = await mountScenario(TagGroupCase, "slots");
		stayOnPage(view);
		const [bug, docs] = items(view);
		expect(bug!.querySelector('[data-slot="leading"] [data-icon="bug"]')).not.toBeNull();
		expect(bug!.querySelector('[data-slot="label"] a[data-router]')).not.toBeNull();
		expect(docs!.querySelector('[data-slot="label"] a[href="#labels-docs"]')).not.toBeNull();
		expect(removeButton(view, "Bug")).not.toBeNull();
		expect(removeButton(view, "Docs")).not.toBeNull();
	});

	it(
		'"tag-group/slots": the empty slot replaces the empty state\'s text',
		interactive,
		async () => {
			const view = await mountScenario(TagGroupCase, "slots");
			await userEvent.click(removeButton(view, "Bug"));
			await userEvent.click(removeButton(view, "Docs"));
			await expect
				.poll(() => group(view).querySelector('[data-slot="empty"]')?.textContent?.trim())
				.toBe("Nothing here yet.");
		},
	);

	it('"tag-group/dev-warnings": warns when the list has no name', interactive, async () => {
		const warning = /\[ITagGroup\] has no name/;
		allowConsole(warning, "The case renders a group with no label and no ariaLabelledby.");
		await mount(TagGroupCase, { props: { scenario: "unnamed" } });
		await expect
			.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
			.toHaveLength(1);
	});

	it("doesn't warn when the list is named by a heading", interactive, async () => {
		await mountScenario(TagGroupCase, "labelledby");
		expect(capturedConsole().filter((entry) => /\[ITagGroup\]/.test(entry.message))).toHaveLength(
			0,
		);
	});

	it('"tag-group/role-and-name": the list and each tag\'s parts can be found by role and name', async () => {
		const view = await mountScenario(TagGroupCase, "removable");
		await expect.element(view.getByRole("list", { name: "Labels" })).toBeVisible();
		await expect.element(view.getByRole("button", { name: "Remove Bug" })).toBeVisible();
		await expect.element(view.locator).toHaveNoAxeViolations();
		await view.unmount();
		const links = await mountScenario(TagGroupCase, "links");
		stayOnPage(links);
		await expect.element(links.getByRole("link", { name: "Docs" })).toBeVisible();
	});

	it('"tag-group/deterministic-dom": the list only with tags, the empty state only without, and no generated ids', async () => {
		const parts = async (scenario: string) => {
			const view = await mountScenario(TagGroupCase, scenario);
			const names = [...group(view).children].map((child) => child.getAttribute("data-slot"));
			const removes = group(view).querySelectorAll('[data-slot="remove"]').length;
			expect(group(view).querySelectorAll("[id]")).toHaveLength(0);
			await view.unmount();
			return { names, removes };
		};
		expect(await parts("removable")).toEqual({ names: ["list"], removes: 3 });
		expect(await parts("empty")).toEqual({ names: ["empty"], removes: 0 });
		expect(await parts("disabled")).toEqual({ names: ["list"], removes: 0 });
		expect(await parts("readonly")).toEqual({ names: ["list"], removes: 0 });
		expect(await parts("links")).toEqual({ names: ["list"], removes: 0 });
	});

	it('"tag-group/deterministic-dom": a tag\'s own disabled takes its remove button away and turns its link off', async () => {
		const view = await mount(TagGroupCase, { props: { scenario: "own" } });
		expect(removeButton(view, "Bug")).not.toBeNull();
		expect(group(view).querySelector('button[aria-label="Remove Docs"]')).toBeNull();
		const docs = items(view)[1]!.querySelector<HTMLElement>(".tag")!;
		expect(docs.hasAttribute("data-disabled")).toBe(true);
		const link = docs.querySelector<HTMLElement>('[role="link"]')!;
		expect(link.hasAttribute("href")).toBe(false);
		expect(link.getAttribute("aria-disabled")).toBe("true");
	});

	it('"tag-group/data-attributes": size is data-size, and the parts carry data-slot', async () => {
		const view = await mountScenario(TagGroupCase, "removable");
		expect(group(view).getAttribute("data-size")).toBe("md");
		expect(list(view)!.getAttribute("data-slot")).toBe("list");
		expect(items(view).every((item) => item.getAttribute("data-slot") === "item")).toBe(true);
		await view.unmount();
		const large = await mount(TagGroupCase, { props: { scenario: "removable", size: "xl" } });
		expect(group(large).getAttribute("data-size")).toBe("xl");
	});

	it('"tag-group/stable-height": the empty state is as tall as a tag', async () => {
		const view = await mountScenario(TagGroupCase, "empty");
		const empty = group(view).querySelector<HTMLElement>('[data-slot="empty"]')!;
		expect(Math.round(empty.getBoundingClientRect().height)).toBe(24);
	});
});
