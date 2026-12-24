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
import { page, userEvent } from "vitest/browser";

import type { TreeViewItem } from "../../../src/components/tree-view/types.ts";
import TreeViewCase from "./TreeViewCase.uf.tsx";
import type { TreeViewCaseProps } from "./TreeViewCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and a press needs the parts where the recipe puts them. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
	await page.viewport(800, 800);
});
afterAll(() => sheet?.remove());
// Each message stays in the page's live region for 5 seconds, so every test starts with it empty.
afterEach(async () => {
	document.documentElement.removeAttribute("dir");
	await wait(120);
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

const WORK: TreeViewItem = {
	id: "work",
	label: "Work",
	children: [
		{ id: "plan", label: "Plan.md" },
		{ id: "budget", label: "Budget.csv" },
	],
};
const FILES: Array<TreeViewItem> = [
	{ id: "docs", label: "Documents", children: [WORK, { id: "cv", label: "CV.pdf" }] },
	{ id: "photos", label: "Photos", lazy: true },
	{ id: "readme", label: "Readme" },
];
const PHOTOS: Array<TreeViewItem> = [
	{ id: "cat", label: "Cat.jpg" },
	{ id: "dog", label: "Dog.jpg" },
];
const LINKS: Array<TreeViewItem> = [
	{
		id: "guide",
		label: "Guide",
		href: "#guide",
		children: [{ id: "start", label: "Start", href: "#start" }],
	},
	{ id: "plain", label: "Plain" },
];
/** A branch with one item that can be checked and one that can't. */
const PARTLY: Array<TreeViewItem> = [
	{
		id: "docs",
		label: "Documents",
		children: [
			{ id: "a", label: "A" },
			{ id: "b", label: "B", disabled: true },
			{ id: "c", label: "C" },
		],
	},
];

type Page = Pick<View, "container">;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

const tree = (view: Page) => view.container.querySelector<HTMLElement>('[role="tree"]')!;
const rows = (view: Page) => [...tree(view).querySelectorAll<HTMLElement>('[role="treeitem"]')];
const nameOf = (element: Element | null) => element?.getAttribute("aria-label") ?? "";
const names = (view: Page) => rows(view).map(nameOf);
const row = (view: Page, name: string) => rows(view).find((each) => nameOf(each) === name)!;
const part = (view: Page, name: string, slot: string) =>
	row(view, name).querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;
const outside = (view: Page) =>
	[...view.container.querySelectorAll("button")].find((each) => each.textContent === "Outside")!;
const stops = (view: Page) =>
	rows(view)
		.filter((each) => each.tabIndex === 0)
		.map(nameOf);
const attribute = (view: Page, name: string, of: string) => row(view, name)?.getAttribute(of);

const press = (keys: string) => userEvent.keyboard(keys);
const focused = () => nameOf(document.activeElement);
const focuses = (name: string) => expect.poll(focused).toBe(name);
const shows = (view: Page, ...expected: Array<string>) =>
	expect.poll(() => names(view)).toEqual(expected);
const opened = (view: Page, name: string, open = true) =>
	expect.poll(() => attribute(view, name, "aria-expanded")).toBe(String(open));
const heard = () => document.querySelector("[data-inkline-announcer]")?.textContent ?? "";
/** The last list of ids the tree reported for a model. */
const last = (view: View<TreeViewCaseProps>, event: string) => view.emitted(event).at(-1)?.[0];

/** `items`, with `next` set on the one with that id. */
const changed = (
	items: Array<TreeViewItem>,
	id: string,
	next: Partial<TreeViewItem>,
): Array<TreeViewItem> =>
	items.map((item) =>
		item.id === id
			? { ...item, ...next }
			: item.children
				? { ...item, children: changed(item.children, id, next) }
				: item,
	);

/** A page that owns the tree's items and models. `set` changes any of them, as the app would. */
async function owned(start: Partial<TreeViewCaseProps> = {}) {
	let props: TreeViewCaseProps = { items: FILES, ...start };
	const view = await mount(TreeViewCase, { props });
	const set = async (next: Pick<Partial<TreeViewCaseProps>, "items" | "expanded">) => {
		props = { ...props, ...next };
		document.dispatchEvent(new CustomEvent("page:set", { detail: next }));
		await view.settle();
	};
	const change = (id: string, next: Partial<TreeViewItem>) =>
		set({ items: changed(props.items, id, next) });
	return { view, set, change };
}

describeTargets("tree-view/tree-view", () => {
	it("tree-view/deterministic-dom: renders each scenario the same on every target, with no ids of its own", async () => {
		for (const scenario of [
			"default",
			"open",
			"multiple",
			"none",
			"links",
			"empty",
			"small",
			"large",
			"disabled",
			"unbound",
			"heading",
			"slots",
		]) {
			const view = await mountScenario(TreeViewCase, scenario);
			await view.expectParity(scenario);
			expect(tree(view).querySelectorAll("[id], [style]")).toHaveLength(0);
			await view.unmount();
		}
	});

	it(
		"tree-view/branch-loads: draws each message the same on every target that asks for the items",
		interactive,
		async () => {
			const view = await mountScenario(TreeViewCase, "loads");
			await view.expectParity("loads");
			expect(names(view)).toContain("Loading…");
		},
	);

	it("passes axe in every state", async () => {
		for (const scenario of [
			"open",
			"multiple",
			"links",
			"loads",
			"empty",
			"disabled",
			"heading",
			"slots",
		]) {
			const view = await mountScenario(TreeViewCase, scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	// Roles, names and states.

	it("tree-view/tree-role: is a tree, with no role between it and its items", async () => {
		const view = await mountScenario(TreeViewCase, "open");
		await expect.element(view.getByRole("tree", { name: "Files" })).toBeInTheDocument();
		for (const item of rows(view)) {
			// Safari doesn't take a wrapper with role="none" as part of a tree.
			expect(item.parentElement!.hasAttribute("role")).toBe(false);
			expect(item.parentElement!.parentElement).toBe(tree(view));
			expect(item.querySelector('[role="treeitem"]')).toBeNull();
		}
	});

	it("tree-view/named: takes its name from label, or from a visible heading", async () => {
		const labelled = await mountScenario(TreeViewCase, "default");
		await expect.element(labelled.getByRole("tree", { name: "Files" })).toBeInTheDocument();
		await labelled.unmount();
		const view = await mountScenario(TreeViewCase, "heading");
		expect(tree(view).hasAttribute("aria-label")).toBe(false);
		await expect.element(view.getByRole("tree", { name: "Your files" })).toBeInTheDocument();
	});

	it("tree-view/item-name: names each item by its label, whatever its slots show, and hides every other part", async () => {
		const view = await mountScenario(TreeViewCase, "slots");
		expect(part(view, "Work", "label").querySelector('b[data-level="2"]')!.textContent).toBe(
			"Work",
		);
		expect(part(view, "Documents", "icon").querySelector('[data-icon="open"]')).not.toBeNull();
		expect(part(view, "Work", "icon").querySelector('[data-icon="closed"]')).not.toBeNull();
		for (const slot of ["guide", "toggle", "icon"]) {
			expect(part(view, "Work", slot).getAttribute("aria-hidden")).toBe("true");
		}
		await view.unmount();
		const boxes = await mountScenario(TreeViewCase, "multiple");
		expect(part(boxes, "Work", "check").getAttribute("aria-hidden")).toBe("true");
	});

	it("tree-view/level-position: gives every item its level, position and set size", async () => {
		const view = await mountScenario(TreeViewCase, "open");
		const place = (name: string) =>
			["aria-level", "aria-posinset", "aria-setsize"].map((each) => attribute(view, name, each));
		expect(place("Documents")).toEqual(["1", "1", "3"]);
		expect(place("Work")).toEqual(["2", "1", "2"]);
		expect(place("Budget.csv")).toEqual(["3", "2", "2"]);
		expect(place("CV.pdf")).toEqual(["2", "2", "2"]);
		expect(place("Readme")).toEqual(["1", "3", "3"]);
	});

	it("tree-view/expanded-state: says whether a branch is open, and says nothing on any other item", async () => {
		const view = await mountScenario(TreeViewCase, "slots");
		expect(attribute(view, "Documents", "aria-expanded")).toBe("true");
		expect(attribute(view, "Work", "aria-expanded")).toBe("false");
		expect(attribute(view, "Photos", "aria-expanded")).toBe("false");
		expect(attribute(view, "CV.pdf", "aria-expanded")).toBeNull();
	});

	it("tree-view/selected-state: uses aria-selected for one, aria-checked for several, and neither for none", async () => {
		const one = await mountScenario(TreeViewCase, "open");
		expect(attribute(one, "Plan.md", "aria-selected")).toBe("true");
		expect(attribute(one, "Work", "aria-selected")).toBe("false");
		expect(tree(one).querySelector("[aria-checked]")).toBeNull();
		expect(tree(one).hasAttribute("aria-multiselectable")).toBe(false);
		await one.unmount();

		const several = await mountScenario(TreeViewCase, "multiple");
		expect(tree(several).getAttribute("aria-multiselectable")).toBe("true");
		expect(attribute(several, "Plan.md", "aria-checked")).toBe("true");
		expect(attribute(several, "Work", "aria-checked")).toBe("mixed");
		expect(attribute(several, "Documents", "aria-checked")).toBe("mixed");
		expect(attribute(several, "CV.pdf", "aria-checked")).toBe("false");
		expect(tree(several).querySelector("[aria-selected]")).toBeNull();
		await several.unmount();

		const none = await mountScenario(TreeViewCase, "none");
		expect(tree(none).querySelector("[aria-selected], [aria-checked]")).toBeNull();
		await none.unmount();

		const disabled = await mountScenario(TreeViewCase, "disabled");
		expect(attribute(disabled, "Documents", "aria-selected")).toBeNull();
		expect(attribute(disabled, "Readme", "aria-selected")).toBe("true");
	});

	it("tree-view/link-item: is an <a> that says which one is current, unless it's disabled", async () => {
		const view = await mountScenario(TreeViewCase, "links");
		expect(row(view, "Guide").tagName).toBe("A");
		expect(attribute(view, "Guide", "href")).toBe("#guide");
		expect(attribute(view, "Guide", "aria-current")).toBeNull();
		expect(attribute(view, "Start", "aria-current")).toBe("page");
		expect(row(view, "Plain").tagName).toBe("DIV");
		expect(row(view, "Old").tagName).toBe("DIV");
		expect(attribute(view, "Old", "href")).toBeNull();
	});

	it("tree-view/data-attributes: marks its parts with data-slot, each item with data-key and the size with data-size", async () => {
		const view = await mountScenario(TreeViewCase, "loads");
		expect(tree(view).dataset.size).toBe("md");
		expect(row(view, "Photos").dataset.key).toBe("item:photos");
		expect(row(view, "Loading…").dataset.key).toBe("status:photos");
		expect(row(view, "Loading…").dataset.slot).toBe("status");
		expect(row(view, "Loading…").dataset.status).toBe("loading");
		expect(row(view, "No items").dataset.status).toBe("empty");
		expect(row(view, "Couldn't load. Try again").dataset.status).toBe("failed");
		await view.unmount();
		const several = await mountScenario(TreeViewCase, "multiple");
		// The icon's holder is always there, and hidden while it's empty.
		const slots = (name: string) =>
			[...row(several, name).querySelectorAll<HTMLElement>("[data-slot]")]
				.map((each) => each.dataset.slot)
				.filter((slot) => slot !== "icon");
		expect(slots("Work")).toEqual(["guide", "toggle", "check", "label"]);
		expect(slots("CV.pdf")).toEqual(["guide", "spacer", "check", "label"]);
	});

	it("shows no holder for an icon the page doesn't give", async () => {
		const view = await mountScenario(TreeViewCase, "slots");
		expect(part(view, "Work", "icon").getClientRects().length).toBeGreaterThan(0);
		expect(part(view, "CV.pdf", "icon").getClientRects()).toHaveLength(0);
	});

	// The keyboard.

	it(
		"tree-view/one-tab-stop: starts on the first item, follows focus, and is one press of Tab from leaving",
		interactive,
		async () => {
			const { view } = await owned({ expanded: ["docs"] });
			expect(stops(view)).toEqual(["Documents"]);
			row(view, "Documents").focus();
			await press("{ArrowDown}");
			await focuses("Work");
			await expect.poll(() => stops(view)).toEqual(["Work"]);
			await userEvent.tab();
			expect(document.activeElement).toBe(outside(view));
			await userEvent.tab({ shift: true });
			await focuses("Work");
		},
	);

	it("tree-view/one-tab-stop: starts on the first picked item on screen", async () => {
		const view = await mountScenario(TreeViewCase, "open");
		expect(stops(view)).toEqual(["Plan.md"]);
	});

	it(
		"tree-view/one-tab-stop: goes back to the first item when the one that had focus leaves",
		interactive,
		async () => {
			const { view, set } = await owned();
			row(view, "Readme").focus();
			outside(view).focus();
			await expect.poll(() => stops(view)).toEqual(["Readme"]);
			await set({ items: FILES.slice(0, 2) });
			await expect.poll(() => stops(view)).toEqual(["Documents"]);
			expect(document.activeElement).toBe(outside(view));
		},
	);

	it(
		"tree-view/arrow-keys: Up, Down, Home and End move through the items on screen, and stop at both ends",
		interactive,
		async () => {
			const { view } = await owned({ expanded: ["docs"] });
			row(view, "Documents").focus();
			for (const [key, name] of [
				["{ArrowUp}", "Documents"],
				["{ArrowDown}{ArrowDown}", "CV.pdf"],
				["{ArrowUp}", "Work"],
				["{End}", "Readme"],
				["{ArrowDown}", "Readme"],
				["{Home}", "Documents"],
			] as const) {
				await press(key);
				await focuses(name);
			}
			// The browser would scroll the page with these as well.
			for (const key of ["ArrowDown", "ArrowUp", "Home", "End", " "]) {
				const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
				document.activeElement!.dispatchEvent(event);
				expect(event.defaultPrevented).toBe(true);
			}
		},
	);

	it(
		"tree-view/open-close-keys: Right opens a branch, then goes in, and Left closes it, then goes to its parent",
		interactive,
		async () => {
			const { view } = await owned();
			const element = row(view, "Documents");
			element.focus();
			await press("{ArrowRight}");
			await opened(view, "Documents");
			// The same element, or a screen reader would start again.
			expect(row(view, "Documents")).toBe(element);
			expect(document.activeElement).toBe(element);
			await press("{ArrowRight}");
			await focuses("Work");
			await press("{ArrowRight}");
			await opened(view, "Work");
			await press("{ArrowRight}");
			await focuses("Plan.md");
			await press("{ArrowRight}");
			await frames();
			expect(focused()).toBe("Plan.md");
			await press("{ArrowLeft}");
			await focuses("Work");
			await press("{ArrowLeft}");
			await opened(view, "Work", false);
			await press("{ArrowLeft}");
			await focuses("Documents");
			await press("{ArrowLeft}");
			await shows(view, "Documents", "Photos", "Readme");
			expect(document.activeElement).toBe(element);
		},
	);

	it(
		"tree-view/keys-follow-direction: Left opens and Right closes in right-to-left",
		interactive,
		async () => {
			document.documentElement.dir = "rtl";
			const { view } = await owned();
			row(view, "Documents").focus();
			await press("{ArrowRight}");
			await frames();
			expect(attribute(view, "Documents", "aria-expanded")).toBe("false");
			await press("{ArrowLeft}");
			await opened(view, "Documents");
			await press("{ArrowLeft}");
			await focuses("Work");
			await press("{ArrowRight}");
			await focuses("Documents");
			await press("{ArrowRight}");
			await opened(view, "Documents", false);
		},
	);

	const WORDS = ["Alpha", "my budget", "my_notes", "Beta", "Bravo", "_draft"].map((label) => ({
		id: label,
		label,
	}));

	it(
		"tree-view/typeahead: goes to the next name that starts with what's typed, with capitals, spaces and symbols",
		interactive,
		async () => {
			const { view } = await owned({ items: WORDS });
			row(view, "Alpha").focus();
			await press("my{Shift>}_{/Shift}");
			await focuses("my_notes");
			await press("{Home}my b");
			await focuses("my budget");
			expect(view.emitted("selectedChange")).toEqual([]);
			await press("{Home}{Shift>}B{/Shift}");
			await focuses("Beta");
			// The same letter again goes to the next one that starts with it.
			await press("b");
			await focuses("Bravo");
			await press("{Home}zzz");
			await focuses("Alpha");
		},
	);

	it(
		"tree-view/typeahead: every key that isn't typing ends it, so Space picks right after it",
		interactive,
		async () => {
			for (const key of [
				"{ArrowDown}",
				"{ArrowUp}",
				"{ArrowLeft}",
				"{ArrowRight}",
				"{Home}",
				"{End}",
				"{Enter}",
				"*",
			]) {
				const { view } = await owned({ items: WORDS });
				row(view, "Alpha").focus();
				// Sent straight to the page, so the `Space` can't come after the typing has timed out.
				const send = (name: string) =>
					document.activeElement!.dispatchEvent(
						new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }),
					);
				send("b");
				send(key.replaceAll(/[{}]/g, ""));
				if (key === "{Enter}") {
					// From an item that isn't picked yet, since `Enter` picks the one it's on.
					row(view, "Bravo").focus();
				}
				const target = focused();
				send(" ");
				await expect.poll(() => last(view, "selectedChange"), { message: key }).toEqual([target]);
				await view.unmount();
			}
		},
	);

	it(
		"tree-view/open-siblings: * opens every branch beside the focused item, in one change",
		interactive,
		async () => {
			const { view } = await owned();
			row(view, "Readme").focus();
			await press("*");
			await opened(view, "Documents");
			await opened(view, "Photos");
			expect(attribute(view, "Work", "aria-expanded")).toBe("false");
			await press("*");
			await frames();
			expect(view.emitted("expandedChange")).toEqual([[["docs", "photos"]]]);
		},
	);

	it(
		"tree-view/modifier-keys: leaves a key with Ctrl, Alt or Cmd to the page",
		interactive,
		async () => {
			const { view } = await owned();
			row(view, "Documents").focus();
			for (const modifier of ["ctrlKey", "altKey", "metaKey"]) {
				for (const key of ["ArrowDown", "ArrowRight", "Home", "End", "Enter", " ", "*", "r"]) {
					const event = new KeyboardEvent("keydown", {
						key,
						[modifier]: true,
						bubbles: true,
						cancelable: true,
					});
					row(view, "Documents").dispatchEvent(event);
					expect(event.defaultPrevented).toBe(false);
				}
			}
			await frames();
			expect(focused()).toBe("Documents");
			expect(view.emitted("selectedChange")).toEqual([]);
			expect(view.emitted("expandedChange")).toEqual([]);
		},
	);

	// Opening and picking.

	it(
		"tree-view/press-opens: a press on a branch's name opens and closes it, and so does Enter, whatever the selection",
		interactive,
		async () => {
			for (const selection of ["none", "single", "multiple"] as const) {
				const { view } = await owned({ selection });
				const picked = selection === "single" ? [[["docs"]]] : [];
				await userEvent.click(part(view, "Documents", "label"));
				await opened(view, "Documents");
				expect(focused()).toBe("Documents");
				await press("{Enter}");
				await opened(view, "Documents", false);
				expect(view.emitted("selectedChange")).toEqual(picked);
				await view.unmount();
			}
		},
	);

	it(
		"tree-view/press-opens: a press on the chevron opens it and picks nothing",
		interactive,
		async () => {
			const { view } = await owned();
			await userEvent.click(part(view, "Documents", "toggle"));
			await opened(view, "Documents");
			expect(view.emitted("selectedChange")).toEqual([]);
		},
	);

	it(
		"tree-view/hides-closed: leaves what's in a closed branch out of the page",
		interactive,
		async () => {
			const { view } = await owned({ expanded: ["docs", "work"] });
			await userEvent.click(part(view, "Documents", "toggle"));
			await shows(view, "Documents", "Photos", "Readme");
			expect(view.container.textContent).not.toContain("Plan.md");
			// What was open inside it is open again.
			await userEvent.click(part(view, "Documents", "toggle"));
			await expect.poll(() => names(view)).toContain("Plan.md");
		},
	);

	it("tree-view/focus-never-selects: moving focus picks nothing", interactive, async () => {
		const { view } = await owned({ expanded: ["docs", "work"] });
		row(view, "Documents").focus();
		await press("{ArrowDown}{End}{Home}r{ArrowUp}");
		await frames();
		expect(view.emitted("selectedChange")).toEqual([]);
	});

	it(
		"tree-view/select-keys: Space picks the focused item, and leaves its branch as it was",
		interactive,
		async () => {
			const { view } = await owned();
			row(view, "Documents").focus();
			await press(" ");
			await expect.poll(() => attribute(view, "Documents", "aria-selected")).toBe("true");
			expect(view.emitted("selectedChange")).toEqual([[["docs"]]]);
			expect(view.emitted("expandedChange")).toEqual([]);
		},
	);

	it(
		"tree-view/checks-branch: checks everything in a branch, then clears it, and only its box does",
		interactive,
		async () => {
			const { view } = await owned({
				expanded: ["docs", "work"],
				selection: "multiple",
				selected: ["plan"],
			});
			await userEvent.click(part(view, "Documents", "check"));
			await expect.poll(() => attribute(view, "Documents", "aria-checked")).toBe("true");
			expect(last(view, "selectedChange")).toEqual(["plan", "budget", "cv"]);
			await userEvent.click(part(view, "Documents", "check"));
			await expect.poll(() => attribute(view, "Documents", "aria-checked")).toBe("false");
			expect(last(view, "selectedChange")).toEqual([]);
			expect(view.emitted("expandedChange")).toEqual([]);
		},
	);

	it(
		"tree-view/checks-branch: leaves a disabled item out, so its branch is mixed, and can still be cleared",
		interactive,
		async () => {
			const { view } = await owned({ items: PARTLY, expanded: ["docs"], selection: "multiple" });
			row(view, "Documents").focus();
			await press(" ");
			await expect.poll(() => attribute(view, "Documents", "aria-checked")).toBe("mixed");
			expect(last(view, "selectedChange")).toEqual(["a", "c"]);
			expect(attribute(view, "B", "aria-checked")).toBe("false");
			await press(" ");
			await expect.poll(() => attribute(view, "Documents", "aria-checked")).toBe("false");
			expect(last(view, "selectedChange")).toEqual([]);
		},
	);

	it(
		"tree-view/selected-ends: a branch's id stands for what's in it, and selected comes back as items with no children",
		interactive,
		async () => {
			const { view } = await owned({
				expanded: ["docs", "work"],
				selection: "multiple",
				selected: ["docs"],
			});
			expect(attribute(view, "Plan.md", "aria-checked")).toBe("true");
			expect(attribute(view, "Documents", "aria-checked")).toBe("true");
			await userEvent.click(part(view, "Plan.md", "label"));
			await expect.poll(() => last(view, "selectedChange")).toEqual(["budget", "cv"]);
		},
	);

	it(
		"tree-view/selected-ends: a branch's id leaves out its disabled items",
		interactive,
		async () => {
			const { view } = await owned({
				items: PARTLY,
				expanded: ["docs"],
				selection: "multiple",
				selected: ["docs"],
			});
			expect(attribute(view, "A", "aria-checked")).toBe("true");
			expect(attribute(view, "B", "aria-checked")).toBe("false");
			expect(attribute(view, "Documents", "aria-checked")).toBe("mixed");
			await userEvent.click(part(view, "C", "label"));
			await expect.poll(() => last(view, "selectedChange")).toEqual(["a"]);
		},
	);

	it(
		"tree-view/selected-ends: a branch checked before it loads checks what loads",
		interactive,
		async () => {
			const { view, change } = await owned({ expanded: ["photos"], selection: "multiple" });
			await userEvent.click(part(view, "Photos", "check"));
			await expect.poll(() => last(view, "selectedChange")).toEqual(["photos"]);
			await change("photos", { children: PHOTOS });
			await expect.poll(() => attribute(view, "Cat.jpg", "aria-checked")).toBe("true");
			await userEvent.click(part(view, "Cat.jpg", "label"));
			await expect.poll(() => last(view, "selectedChange")).toEqual(["dog"]);
			await expect.poll(() => attribute(view, "Photos", "aria-checked")).toBe("mixed");
		},
	);

	it(
		"tree-view/selected-kept: keeps an id it doesn't know as people check other items",
		interactive,
		async () => {
			const { view } = await owned({ selection: "multiple", selected: ["cat", "readme"] });
			await userEvent.click(part(view, "Readme", "label"));
			await expect.poll(() => last(view, "selectedChange")).toEqual(["cat"]);
			await userEvent.click(part(view, "Readme", "label"));
			await expect.poll(() => last(view, "selectedChange")).toEqual(["cat", "readme"]);
		},
	);

	it(
		"tree-view/disabled-reachable: a disabled item takes focus, can't be picked or followed, and still opens",
		interactive,
		async () => {
			const { view } = await owned({
				items: [
					{ id: "old", label: "Old", disabled: true, children: [{ id: "a", label: "A" }] },
					{ id: "link", label: "Link", href: "#link", disabled: true },
					{ id: "kept", label: "Kept", disabled: true },
				],
				selected: ["kept"],
			});
			row(view, "Old").focus();
			await press(" {Enter}");
			await opened(view, "Old");
			expect(attribute(view, "Old", "aria-disabled")).toBe("true");
			await press("{ArrowDown}{ArrowDown}");
			await focuses("Link");
			expect(attribute(view, "Link", "href")).toBeNull();
			await userEvent.click(part(view, "Link", "label"));
			await frames();
			expect(view.emitted("selectedChange")).toEqual([]);
			expect(attribute(view, "Kept", "aria-selected")).toBe("true");
		},
	);

	// Focus, when the item that has it leaves.

	it(
		"tree-view/keeps-focus: goes to the nearest branch still on screen when the app closes the ones around it",
		interactive,
		async () => {
			const { view, set } = await owned({ expanded: ["docs", "work"] });
			row(view, "Plan.md").focus();
			await set({ expanded: ["docs"] });
			await focuses("Work");
			row(view, "CV.pdf").focus();
			await set({ expanded: [] });
			await focuses("Documents");
		},
	);

	it(
		"tree-view/keeps-focus: goes to the branch when its chevron closes it around the focus",
		interactive,
		async () => {
			const { view } = await owned({ expanded: ["docs", "work"] });
			row(view, "Plan.md").focus();
			// Safari moves no focus on a press, so nothing but the tree puts it right.
			part(view, "Documents", "toggle").dispatchEvent(
				new MouseEvent("click", { bubbles: true, cancelable: true }),
			);
			await focuses("Documents");
		},
	);

	it(
		"tree-view/keeps-focus: goes to the item now in a top-level one's place, or the last, then the message",
		interactive,
		async () => {
			// Angular warns when every row is new, which is what happens as the last item leaves.
			allowConsole(/NG0956/, "the tree's only row turns into the message, and back");
			const { view, set } = await owned({ expanded: ["docs"] });
			row(view, "CV.pdf").focus();
			await set({ items: FILES.slice(1) });
			await focuses("Photos");
			row(view, "Readme").focus();
			await set({ items: FILES.slice(1, 2) });
			await focuses("Photos");
			await set({ items: [] });
			await focuses("No items");
			await set({ items: FILES });
			await focuses("Documents");
		},
	);

	it(
		"tree-view/keeps-focus: stays on an item that moves, or turns from a link into plain text",
		interactive,
		async () => {
			const items = [...FILES, { id: "site", label: "Site", href: "#site" }];
			const { view, set, change } = await owned({ items });
			row(view, "Site").focus();
			await change("site", { disabled: true });
			await expect.poll(() => row(view, "Site").tagName).toBe("DIV");
			await focuses("Site");
			await set({ items: [...items].reverse() });
			await expect.poll(() => names(view)[0]).toBe("Site");
			await focuses("Site");
		},
	);

	it("tree-view/keeps-focus: takes no focus that was somewhere else", interactive, async () => {
		const { view, set } = await owned();
		row(view, "Readme").focus();
		outside(view).focus();
		await set({ items: FILES.slice(0, 1) });
		await shows(view, "Documents");
		expect(document.activeElement).toBe(outside(view));
	});

	it("tree-view/keeps-focus: takes no focus that people dropped", interactive, async () => {
		const { view, set } = await owned();
		row(view, "Readme").focus();
		(document.activeElement as HTMLElement).blur();
		await frames();
		await set({ items: FILES.slice(0, 1) });
		await shows(view, "Documents");
		await frames();
		expect(document.activeElement).toBe(document.body);
	});

	// Branches whose items come later.

	const OUTCOMES = [
		{
			ends: "its items",
			result: { children: PHOTOS },
			shown: "Cat.jpg",
			message: "Photos: 2 loaded",
		},
		{ ends: "empty", result: { children: [] }, shown: "No items", message: "Photos: No items" },
		{
			ends: "failed",
			result: { failed: true },
			shown: "Couldn't load. Try again",
			message: "Photos: Couldn't load. Try again",
		},
	];
	for (const { ends, result, shown, message } of OUTCOMES) {
		it(
			`tree-view/branch-loads, tree-view/load-announced: a load that ends in ${ends} shows it, says so, and moves focus from the message`,
			interactive,
			async () => {
				const { view, change } = await owned();
				row(view, "Photos").focus();
				await press("{ArrowRight}");
				await opened(view, "Photos");
				await press("{ArrowRight}");
				await focuses("Loading…");
				expect(attribute(view, "Loading…", "aria-level")).toBe("2");
				expect(attribute(view, "Loading…", "aria-selected")).toBeNull();
				expect(view.emitted("load")).toEqual([["photos"]]);

				await change("photos", result);
				await focuses(shown);
				expect(names(view)).not.toContain("Loading…");
				expect(attribute(view, "Photos", "aria-expanded")).toBe("true");
				await expect.poll(heard).toBe(message);
			},
		);
	}

	it(
		"tree-view/load-announced: says it in the app's own words, whatever is in the name",
		interactive,
		async () => {
			const { view, change } = await owned({
				items: [{ id: "photos", label: "$& Fotos", lazy: true }],
				expanded: ["photos"],
				labels: { loading: "Lädt…", loaded: "{label}: {count} geladen" },
			});
			expect(names(view)).toContain("Lädt…");
			await change("photos", { children: PHOTOS });
			await expect.poll(heard).toBe("$& Fotos: 2 geladen");
		},
	);

	it(
		"tree-view/load-announced: says nothing about a branch people closed while it loaded",
		interactive,
		async () => {
			const { view, change } = await owned({ expanded: ["photos"] });
			await userEvent.click(part(view, "Photos", "toggle"));
			await opened(view, "Photos", false);
			await change("photos", { children: PHOTOS });
			await wait(150);
			expect(heard()).toBe("");
			// Opening it later is no news either, since the load ended long ago.
			await userEvent.click(part(view, "Photos", "toggle"));
			await expect.poll(() => names(view)).toContain("Cat.jpg");
			await wait(150);
			expect(heard()).toBe("");
		},
	);

	it(
		"tree-view/try-again: loads a failed branch again with Enter, Space or a press, and keeps focus",
		interactive,
		async () => {
			for (const how of ["{Enter}", " ", "press"]) {
				const { view, change } = await owned({ expanded: ["photos"] });
				for (const count of [2, 3]) {
					await change("photos", { failed: true });
					const failed = row(view, "Couldn't load. Try again");
					if (how === "press") {
						await userEvent.click(failed);
					} else {
						failed.focus();
						await press(how);
					}
					await expect.poll(() => view.emitted("load").length).toBe(count);
					await change("photos", { failed: false });
					await focuses("Loading…");
					expect(view.emitted("load")).toHaveLength(count);
				}
				await view.unmount();
			}
		},
	);

	it(
		"tree-view/try-again: a second try that works shows the items, and says so",
		interactive,
		async () => {
			const { view, change } = await owned({ expanded: ["photos"] });
			await change("photos", { failed: true });
			await userEvent.click(row(view, "Couldn't load. Try again"));
			await expect.poll(() => view.emitted("load")).toEqual([["photos"], ["photos"]]);
			await change("photos", { failed: false });
			await focuses("Loading…");
			await change("photos", { children: PHOTOS });
			await focuses("Cat.jpg");
			await expect.poll(heard).toContain("Photos: 2 loaded");
		},
	);

	it(
		"tree-view/loads-once: fires for a branch people open, and not again as they close and open it",
		interactive,
		async () => {
			const { view, change } = await owned();
			row(view, "Photos").focus();
			for (const [key, open] of [
				["{ArrowRight}", true],
				["{ArrowLeft}", false],
				["{ArrowRight}", true],
			] as const) {
				await press(key);
				await opened(view, "Photos", open);
			}
			await frames();
			expect(view.emitted("load")).toEqual([["photos"]]);
			await change("photos", { children: PHOTOS });
			await press("{ArrowLeft}");
			await opened(view, "Photos", false);
			await press("{ArrowRight}");
			await opened(view, "Photos");
			expect(view.emitted("load")).toHaveLength(1);
			// Taking the items away is how an app refreshes a branch.
			await change("photos", { children: undefined });
			await expect.poll(() => view.emitted("load")).toHaveLength(2);
		},
	);

	it(
		"tree-view/loads-once: fires for a branch that's open as the page starts",
		interactive,
		async () => {
			const { view } = await owned({ expanded: ["photos"] });
			// The live region is there long before the load ends, or screen readers wouldn't hear it.
			expect(document.querySelector("[data-inkline-announcer]")).not.toBeNull();
			await expect.poll(() => view.emitted("load")).toEqual([["photos"]]);
		},
	);

	it("tree-view/loads-once: fires once for a branch the app opens", interactive, async () => {
		const { view, set } = await owned();
		expect(view.emitted("load")).toEqual([]);
		await set({ expanded: ["docs", "photos"] });
		await opened(view, "Photos");
		await expect.poll(() => view.emitted("load")).toEqual([["photos"]]);
	});

	it(
		"tree-view/loads-once: fires once for an open branch that arrives as its parent loads",
		interactive,
		async () => {
			const { view, change } = await owned({ expanded: ["photos", "trip"] });
			await expect.poll(() => view.emitted("load")).toEqual([["photos"]]);
			await change("photos", { children: [{ id: "trip", label: "Trip", lazy: true }] });
			await expect.poll(() => view.emitted("load")).toEqual([["photos"], ["trip"]]);
			// A change somewhere else doesn't end it, however deep it is.
			await userEvent.click(part(view, "Documents", "toggle"));
			await opened(view, "Documents");
			await frames();
			expect(view.emitted("load")).toHaveLength(2);
			await change("trip", { children: PHOTOS });
			await expect.poll(heard).toContain("Trip: 2 loaded");
		},
	);

	it(
		"tree-view/loads-once: fires again for a branch whose load ended while it was closed, once its items are taken away",
		interactive,
		async () => {
			const { view, change } = await owned({ expanded: ["photos"] });
			await userEvent.click(part(view, "Photos", "toggle"));
			await opened(view, "Photos", false);
			await change("photos", { children: PHOTOS });
			await change("photos", { children: undefined });
			expect(view.emitted("load")).toHaveLength(1);
			await userEvent.click(part(view, "Photos", "toggle"));
			await expect.poll(() => view.emitted("load")).toHaveLength(2);
		},
	);

	it(
		"tree-view/loads-once: fires once for a new try, when something else changes before the app clears failed",
		interactive,
		async () => {
			const { view, change } = await owned({ expanded: ["photos"] });
			await change("photos", { failed: true });
			await userEvent.click(row(view, "Couldn't load. Try again"));
			await userEvent.click(part(view, "Documents", "toggle"));
			await opened(view, "Documents");
			await change("photos", { failed: false });
			await frames();
			expect(view.emitted("load")).toHaveLength(2);
		},
	);

	it(
		"tree-view/empty-tree: shows one row that says it has no items, and it takes focus",
		interactive,
		async () => {
			const { view } = await owned({ items: [] });
			expect(names(view)).toEqual(["No items"]);
			row(view, "No items").focus();
			expect(stops(view)).toEqual(["No items"]);
			await press("{ArrowDown}{ArrowRight}{ArrowLeft}{Enter} *n");
			await frames();
			expect(focused()).toBe("No items");
			expect(view.emitted("selectedChange")).toEqual([]);
		},
	);

	// The page's side.

	it("tree-view/controllable: keeps its own state when nothing is bound", interactive, async () => {
		const view = await mountScenario(TreeViewCase, "unbound");
		await userEvent.click(part(view, "Documents", "label"));
		await opened(view, "Documents");
		await expect.poll(() => attribute(view, "Documents", "aria-selected")).toBe("true");
	});

	it(
		"tree-view/controllable: reports each change once, and nothing when a press changes nothing",
		interactive,
		async () => {
			const { view } = await owned();
			await userEvent.click(part(view, "Documents", "label"));
			await opened(view, "Documents");
			await userEvent.click(part(view, "Documents", "label"));
			await opened(view, "Documents", false);
			expect(view.emitted("expandedChange")).toEqual([[["docs"]], [[]]]);
			expect(view.emitted("selectedChange")).toEqual([[["docs"]]]);
			await view.unmount();

			const off = await owned({
				items: [
					{ id: "docs", label: "Documents", children: [{ id: "a", label: "A", disabled: true }] },
				],
				selection: "multiple",
			});
			await userEvent.click(part(off.view, "Documents", "check"));
			await frames();
			expect(off.view.emitted("selectedChange")).toEqual([]);
		},
	);

	it("tree-view/controllable: follows a page that keeps what it had", interactive, async () => {
		const { view } = await owned({ mode: "kept" });
		await userEvent.click(part(view, "Documents", "toggle"));
		await expect.poll(() => view.emitted("expandedChange")).toEqual([[["docs"]]]);
		await opened(view, "Documents", false);
	});

	it(
		"tree-view/root-attributes: puts attributes, classes and listeners on the root",
		interactive,
		async () => {
			const view = await mountScenario(TreeViewCase, "default");
			expect(tree(view).id).toBe("tree");
			expect(tree(view).classList.contains("tree-view")).toBe(true);
			expect(tree(view).classList.contains("mine")).toBe(true);
			tree(view).dispatchEvent(new AnimationEvent("animationend", { bubbles: true }));
			await expect.poll(() => view.emitted("rootEnd")).toHaveLength(1);
		},
	);

	/**
	 * Whether each press goes nowhere, as every listener below the root reads it on the way down. So a
	 * router's own listener on the root reads the same, whichever of the two was added first.
	 */
	function presses(view: Page) {
		const prevented: Array<boolean> = [];
		tree(view).addEventListener("click", (event) => {
			prevented.push(event.defaultPrevented);
			// The test page stays where it is.
			event.preventDefault();
		});
		for (const wrapper of tree(view).children) {
			wrapper.addEventListener("click", (event) => prevented.push(event.defaultPrevented), {
				capture: true,
			});
		}
		return prevented;
	}

	it(
		"tree-view/root-attributes: a page's listener sees that a press on a link's chevron goes nowhere",
		interactive,
		async () => {
			const { view } = await owned({ items: LINKS });
			const prevented = presses(view);
			await userEvent.click(part(view, "Guide", "toggle"));
			await opened(view, "Guide");
			expect(prevented).toEqual([true, true]);
			await userEvent.click(part(view, "Guide", "label"));
			await expect.poll(() => prevented).toEqual([true, true, false, false]);
		},
	);

	it(
		"tree-view/link-item: opens a linked branch as it's followed, and only the chevron and Left close it",
		interactive,
		async () => {
			const { view } = await owned({ items: LINKS });
			const prevented = presses(view);
			row(view, "Guide").focus();
			await press("{Enter}");
			await opened(view, "Guide");
			await press("{Enter}");
			await expect.poll(() => prevented).toEqual([false, false, false, false]);
			expect(attribute(view, "Guide", "aria-expanded")).toBe("true");
			expect(view.emitted("selectedChange")).toEqual([[["guide"]]]);
			await userEvent.click(part(view, "Guide", "toggle"));
			await opened(view, "Guide", false);
		},
	);

	it(
		"tree-view/link-item: leaves the tree as it was when a press with a modifier opens a link elsewhere",
		interactive,
		async () => {
			const { view } = await owned({ items: LINKS });
			let followed: boolean | undefined;
			// The link would open a tab of its own, so the page stops it once the tree has seen it.
			view.container.addEventListener("click", (event) => {
				followed = !event.defaultPrevented;
				event.preventDefault();
			});
			for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
				followed = false;
				part(view, "Guide", "label").dispatchEvent(
					new MouseEvent("click", { bubbles: true, cancelable: true, [modifier]: true }),
				);
				expect(followed).toBe(true);
			}
			await frames();
			expect(view.emitted("expandedChange")).toEqual([]);
			expect(view.emitted("selectedChange")).toEqual([]);
		},
	);

	it(
		"tree-view/dev-warnings, tree-view/link-item: warns about links with several, which aren't links",
		interactive,
		async () => {
			allowConsole(/^\[ITreeView\] /, "the page makes a mistake the tree warns about");
			const { view } = await owned({ items: LINKS, selection: "multiple" });
			expect(row(view, "Guide").tagName).toBe("DIV");
			const said = capturedConsole().filter(({ message }) => message.includes("[ITreeView]"));
			expect(said).toHaveLength(1);
			expect(said[0]!.message).toContain('selection="multiple"');
		},
	);

	it(
		"tree-view/dev-warnings: warns about a missing name and a repeated id, once each, and only then",
		interactive,
		async () => {
			allowConsole(/^\[ITreeView\] /, "the page makes a mistake the tree warns about");
			const said = () =>
				capturedConsole()
					.map(({ message }) => message)
					.filter((text) => text.includes("[ITreeView]"));
			const { view, set } = await owned({ expanded: ["docs", "work"] });
			expect(said()).toEqual([]);
			// It reads the items again as they change, since they often come from a server.
			const twice = [...FILES, { id: "readme", label: "Readme again" }];
			await set({ items: twice });
			await expect.poll(() => said().length).toBe(1);
			expect(said()[0]).toContain('the id "readme"');
			// Both are still there, on every target.
			expect(names(view).slice(-2)).toEqual(["Readme", "Readme again"]);
			await set({ expanded: [] });
			expect(said()).toHaveLength(1);
			await view.unmount();
			await owned({ label: "" });
			await expect.poll(() => said().length).toBe(2);
			expect(said()[1]).toContain("has no name");
		},
	);
});
