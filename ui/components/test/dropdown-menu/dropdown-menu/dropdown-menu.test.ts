import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import DropdownMenuCase from "./DropdownMenuCase.uf.tsx";

/** The space a menu keeps from the screen's edge, and its gap to its trigger, in pixels. */
const EDGE = 16;
const GAP = 4;
const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe places and hides the menu. Spec files share a page,
// so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

const SCREEN = { width: 1280, height: 800 };
beforeAll(() => page.viewport(SCREEN.width, SCREEN.height));
afterEach(async () => {
	document.documentElement.removeAttribute("dir");
	await page.viewport(SCREEN.width, SCREEN.height);
});

type Page = Pick<View, "container">;
/** An element by its id, and not an Angular host that has the same one. */
const byId = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(
		`:is(button, [role], dialog, p, kbd, div, span)[id="${id}"]`,
	)!;
const menuOf = (view: Page) => view.container.querySelector<HTMLElement>('[role="menu"]')!;
const itemsOf = (menu: HTMLElement) =>
	Array.from(
		menu.querySelectorAll<HTMLElement>(
			'[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]',
		),
	);
/** An item by its label. */
const item = (menu: HTMLElement, label: string) =>
	itemsOf(menu).find((element) => element.textContent?.startsWith(label))!;
const isOpen = (element: HTMLElement) => element.matches(":popover-open");
/** The label of the item that has focus, or the id of what else has it. */
const focused = () => {
	const active = document.activeElement as HTMLElement | null;
	if (active?.matches('[role^="menuitem"]')) {
		return active.querySelector('[data-slot="label"]')?.textContent;
	}
	return active?.id;
};
const trigger = (view: Page) => byId(view, "trigger");

/** Waits until the menu is open and placed, and focus has moved in. */
async function settled(menu: HTMLElement) {
	await expect.poll(() => menu.getAttribute("data-state")).toBe("open");
	await expect.poll(() => menu.hasAttribute("data-side")).toBe(true);
	await expect.poll(() => menu.contains(document.activeElement)).toBe(true);
}

async function open(view: Page, scenario?: string) {
	await userEvent.click(trigger(view));
	const menu = menuOf(view);
	await settled(menu);
	return menu ?? scenario;
}

const closed = (menu: HTMLElement) =>
	expect.poll(() => menu.getAttribute("data-state")).toBe("closed");

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

describeTargets("dropdown-menu/dropdown-menu", () => {
	it("dropdown-menu/native-popover opens and closes with no script of Inkline's", async () => {
		const view = await mountScenario(DropdownMenuCase, "default");
		const menu = menuOf(view);
		expect(menu.popover).toBe("auto");
		expect(isOpen(menu)).toBe(false);

		await userEvent.click(trigger(view));
		await expect.poll(() => isOpen(menu)).toBe(true);
		await userEvent.click(trigger(view));
		await expect.poll(() => isOpen(menu)).toBe(false);

		await userEvent.click(trigger(view));
		await expect.poll(() => isOpen(menu)).toBe(true);
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => isOpen(menu)).toBe(false);
	});

	it("dropdown-menu/deterministic-dom builds every id from the menu's, and opening it adds nothing", async () => {
		const view = await mountScenario(DropdownMenuCase, "checkable");
		const menu = menuOf(view);
		expect(menu.localName).toBe("div");
		expect(menu.id).toBe("view-options");
		const checkbox = item(menu, "Show archived");
		expect(checkbox.getAttribute("aria-describedby")).toBe("view-options-shortcut-⌘H");
		expect(checkbox.querySelector('[data-slot="shortcut"]')!.id).toBe("view-options-shortcut-⌘H");
		const group = menu.querySelector<HTMLElement>('[role="group"]')!;
		expect(group.getAttribute("aria-labelledby")).toBe("view-options-group-Sort-by");
		expect(group.querySelector('[data-slot="group-label"]')!.id).toBe("view-options-group-Sort-by");

		const tags = () => [...menu.querySelectorAll("*")].map((child) => child.localName);
		const before = tags();
		await userEvent.click(trigger(view));
		await expect.poll(() => isOpen(menu)).toBe(true);
		await frames();
		expect(tags()).toEqual(before);
	});

	it(
		"renders each scenario the same on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of [
				"default",
				"options",
				"checkable",
				"unbound",
				"grouped",
				"attributes",
				"tooltip",
				"named",
			]) {
				const view = await mountScenario(DropdownMenuCase, scenario);
				await view.expectParity(scenario);
				expect(isOpen(menuOf(view))).toBe(false);
				await view.unmount();
			}
		},
	);

	it("dropdown-menu/checked-state gives every checkbox and radio item aria-checked", async () => {
		const view = await mountScenario(DropdownMenuCase, "checkable");
		const menu = menuOf(view);
		expect(
			itemsOf(menu)
				.filter((element) => element.getAttribute("role") !== "menuitem")
				.map((element) => element.getAttribute("aria-checked")),
		).toEqual(["false", "true", "false", "false"]);
	});

	it("dropdown-menu/data-attributes shows its state, its placement and its parts", async () => {
		const view = await mountScenario(DropdownMenuCase, "default");
		const menu = menuOf(view);
		expect(menu.dataset.state).toBe("closed");
		expect(menu.dataset.placement).toBe("bottom");
		expect(item(menu, "Delete file").hasAttribute("data-destructive")).toBe(true);
		expect(item(menu, "Edit").hasAttribute("data-destructive")).toBe(false);
		const slots = (element: HTMLElement) =>
			[...element.children].map((child) => child.getAttribute("data-slot"));
		expect(slots(item(menu, "Edit"))).toEqual(["mark", "icon", "label", "shortcut"]);
		expect(slots(item(menu, "Delete file"))).toEqual(["mark", "label"]);
		expect(menu.querySelector('[role="separator"]')!.getAttribute("data-slot")).toBe("separator");
	});

	it(
		"dropdown-menu/data-attributes follows data-state as it opens and closes",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			expect(menu.dataset.state).toBe("open");
			await userEvent.keyboard("{Escape}");
			await closed(menu);
		},
	);

	it(
		"dropdown-menu/static-separators can't take focus, and the arrow keys skip them",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			const separator = menu.querySelector<HTMLElement>('[role="separator"]')!;
			expect(separator.hasAttribute("tabindex")).toBe(false);
			item(menu, "Archive").focus();
			await userEvent.keyboard("{ArrowDown}");
			expect(focused()).toBe("Delete file");
		},
	);

	it("dropdown-menu/group-names names a group by its heading, which screen readers skip", async () => {
		const view = await mountScenario(DropdownMenuCase, "grouped");
		const [named, plain] = Array.from(menuOf(view).querySelectorAll<HTMLElement>('[role="group"]'));
		const heading = named!.querySelector<HTMLElement>('[data-slot="group-label"]')!;
		expect(named!.getAttribute("aria-labelledby")).toBe(heading.id);
		expect(heading.id).toBe("file-actions-group-Share-with");
		expect(heading.getAttribute("aria-hidden")).toBe("true");
		expect(heading.textContent).toBe("Share with");
		expect(plain!.hasAttribute("aria-labelledby")).toBe(false);
		expect(plain!.querySelector('[data-slot="group-label"]')).toBeNull();
	});

	it(
		"dropdown-menu/shortcut-described reads a shortcut as the item's description, not its name",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			const edit = item(menu, "Edit");
			const shortcut = edit.querySelector<HTMLElement>('[data-slot="shortcut"]')!;
			expect(shortcut.localName).toBe("kbd");
			expect(shortcut.getAttribute("aria-hidden")).toBe("true");
			expect(edit.getAttribute("aria-describedby")).toBe(shortcut.id);
			expect(shortcut.id).toBe("file-actions-shortcut-⌘E");
			expect(edit.hasAttribute("aria-keyshortcuts")).toBe(false);
			await expect.element(page.getByRole("menuitem", { name: "Edit", exact: true })).toBeVisible();
			await expect
				.element(page.getByRole("menuitem", { name: "Edit", exact: true }))
				.toHaveAccessibleDescription("⌘E");
		},
	);

	it(
		"dropdown-menu/role-and-name finds the open menu and its items by role and name",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "checkable");
			await open(view);
			await expect.element(page.getByRole("menu", { name: "View" })).toBeVisible();
			await expect
				.element(page.getByRole("menuitemcheckbox", { name: "Show archived" }))
				.toBeVisible();
			await expect
				.element(page.getByRole("menuitemradio", { name: "Date modified" }))
				.toBeVisible();
			await expect.element(page.getByRole("group", { name: "Sort by" })).toBeVisible();
		},
	);

	it("dropdown-menu/hidden-when-closed keeps a closed menu out of the accessibility tree", async () => {
		const view = await mountScenario(DropdownMenuCase, "default");
		const menu = menuOf(view);
		expect(getComputedStyle(menu).display).toBe("none");
		expect(page.getByRole("menu").query()).toBeNull();
		expect(page.getByRole("menuitem").query()).toBeNull();
	});

	it("dropdown-menu/menu-named is named by its trigger's own id", interactive, async () => {
		const view = await mountScenario(DropdownMenuCase, "named");
		const menu = menuOf(view);
		await expect.poll(() => menu.getAttribute("aria-labelledby")).toBe("my-trigger");
		await view.unmount();
		const other = await mountScenario(DropdownMenuCase, "default");
		await expect.poll(() => menuOf(other).getAttribute("aria-labelledby")).toBe("trigger");
	});

	it(
		"dropdown-menu/trigger-expanded keeps aria-expanded on its trigger in step",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			await expect.poll(() => trigger(view).getAttribute("aria-expanded")).toBe("false");
			const menu = await open(view);
			expect(trigger(view).getAttribute("aria-expanded")).toBe("true");
			await userEvent.keyboard("{Escape}");
			await closed(menu);
			expect(trigger(view).getAttribute("aria-expanded")).toBe("false");
			await userEvent.click(trigger(view));
			await expect.poll(() => trigger(view).getAttribute("aria-expanded")).toBe("true");
			await userEvent.click(byId(view, "before"));
			await expect.poll(() => trigger(view).getAttribute("aria-expanded")).toBe("false");
		},
	);

	it("dropdown-menu/non-modal leaves the page around it as it was", async () => {
		const view = await mountScenario(DropdownMenuCase, "default");
		await userEvent.click(trigger(view));
		await expect.poll(() => isOpen(menuOf(view))).toBe(true);
		expect(
			document.querySelectorAll("[inert], [aria-hidden='true']:not(svg, [data-slot])"),
		).toHaveLength(0);
		expect(menuOf(view).closest('dialog, [role="dialog"]')).toBeNull();
		expect(menuOf(view).getAttribute("aria-modal")).toBeNull();
	});

	it("dropdown-menu/after-trigger comes right after its trigger, in the page's order", async () => {
		const view = await mountScenario(DropdownMenuCase, "default");
		const order = Array.from(
			view.container.querySelectorAll<HTMLElement>('button:not([role]), [role="menu"]'),
		);
		expect(order.indexOf(menuOf(view))).toBe(order.indexOf(trigger(view)) + 1);
	});

	it(
		"dropdown-menu/opens-on-click opens on a click, and not as the press starts",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = menuOf(view);
			trigger(view).dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
			trigger(view).dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
			await frames();
			expect(isOpen(menu)).toBe(false);
			await userEvent.click(trigger(view));
			await settled(menu);
		},
	);

	it(
		"dropdown-menu/runs-on-click runs an item on a click, and not as the press starts",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			const duplicate = item(menu, "Duplicate");
			duplicate.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
			duplicate.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
			duplicate.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
			await frames();
			expect(view.emitted("select")).toEqual([]);
			expect(isOpen(menu)).toBe(true);
			await userEvent.click(duplicate);
			expect(view.emitted("select").map(([name]) => name)).toEqual(["duplicate"]);
		},
	);

	it(
		"dropdown-menu/hover-mouse-only moves focus on a mouse's hover, and not a pen's or a finger's",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			await userEvent.hover(item(menu, "Duplicate"));
			await expect.poll(focused).toBe("Duplicate");
			for (const pointerType of ["touch", "pen"]) {
				item(menu, "Delete file").dispatchEvent(
					new PointerEvent("pointermove", { bubbles: true, pointerType }),
				);
			}
			await frames();
			expect(focused()).toBe("Duplicate");
		},
	);

	it(
		"dropdown-menu/trigger-keys opens on the first item with Enter, Space and ArrowDown, and the last with ArrowUp",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = menuOf(view);
			for (const [key, first] of [
				["{Enter}", "Edit"],
				["[Space]", "Edit"],
				["{ArrowDown}", "Edit"],
				["{ArrowUp}", "Delete file"],
			]) {
				trigger(view).focus();
				await userEvent.keyboard(key!);
				await settled(menu);
				expect(focused()).toBe(first);
				await userEvent.keyboard("{Escape}");
				await closed(menu);
				expect(focused()).toBe("trigger");
			}
		},
	);

	it(
		"dropdown-menu/focus-first-item moves focus in however it opens, before the next key",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = menuOf(view);
			await userEvent.click(trigger(view));
			await settled(menu);
			expect(focused()).toBe("Edit");
			await userEvent.keyboard("{Escape}");
			await closed(menu);
			// The second key comes before the menu's `toggle`.
			trigger(view).focus();
			await userEvent.keyboard("{Enter}{ArrowDown}");
			await settled(menu);
			expect(focused()).toBe("Duplicate");
		},
	);

	it(
		"dropdown-menu/roving-focus moves real focus, with only the trigger in the tab order",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = menuOf(view);
			expect(itemsOf(menu).map((element) => element.getAttribute("tabindex"))).toEqual(
				itemsOf(menu).map(() => "-1"),
			);
			expect(menu.hasAttribute("aria-activedescendant")).toBe(false);
			byId(view, "before").focus();
			await userEvent.tab();
			expect(focused()).toBe("trigger");
			await userEvent.tab();
			expect(focused()).toBe("after");
			await open(view);
			expect(document.activeElement).toBe(item(menu, "Edit"));
		},
	);

	it("dropdown-menu/arrow-keys moves to the next and previous item", interactive, async () => {
		const view = await mountScenario(DropdownMenuCase, "default");
		await open(view);
		await userEvent.keyboard("{ArrowDown}");
		expect(focused()).toBe("Duplicate");
		await userEvent.keyboard("{ArrowDown}");
		expect(focused()).toBe("Archive");
		await userEvent.keyboard("{ArrowUp}");
		expect(focused()).toBe("Duplicate");
	});

	it("dropdown-menu/wraps from the last item to the first, and back", interactive, async () => {
		const view = await mountScenario(DropdownMenuCase, "default");
		await open(view);
		await userEvent.keyboard("{ArrowUp}");
		expect(focused()).toBe("Delete file");
		await userEvent.keyboard("{ArrowDown}");
		expect(focused()).toBe("Edit");
	});

	it("dropdown-menu/home-end moves to the first and the last item", interactive, async () => {
		const view = await mountScenario(DropdownMenuCase, "default");
		await open(view);
		await userEvent.keyboard("{End}");
		expect(focused()).toBe("Delete file");
		await userEvent.keyboard("{Home}");
		expect(focused()).toBe("Edit");
	});

	it(
		"dropdown-menu/typeahead moves to what was typed, and a repeated letter cycles",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			await open(view);
			await userEvent.keyboard("d");
			expect(focused()).toBe("Duplicate");
			await userEvent.keyboard("d");
			expect(focused()).toBe("Delete file");
			await new Promise((resolve) => setTimeout(resolve, 600));
			await userEvent.keyboard("de");
			expect(focused()).toBe("Delete file");
			await new Promise((resolve) => setTimeout(resolve, 600));
			// Disabled items stay in reach.
			await userEvent.keyboard("a");
			expect(focused()).toBe("Archive");
		},
	);

	it(
		"dropdown-menu/typeahead-ignores-modifiers lets a shortcut through to the page",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			await open(view);
			const heard: Array<boolean> = [];
			const listener = (event: KeyboardEvent) => heard.push(event.defaultPrevented);
			window.addEventListener("keydown", listener);
			try {
				await userEvent.keyboard("{Control>}d{/Control}");
				await userEvent.keyboard("{Alt>}d{/Alt}");
			} finally {
				window.removeEventListener("keydown", listener);
			}
			expect(focused()).toBe("Edit");
			// The modifier's own key, then the letter, each time.
			expect(heard).toEqual([false, false, false, false]);
		},
	);

	it(
		"dropdown-menu/enter-runs runs the item with Enter and closes the menu",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await closed(menu);
			expect(view.emitted("select").map(([name]) => name)).toEqual(["duplicate"]);
			expect(view.emitted("close")).toEqual([["select"]]);
			expect(focused()).toBe("trigger");
			// A held key goes on repeating on the trigger, and opens nothing.
			const repeat = new KeyboardEvent("keydown", {
				key: "Enter",
				repeat: true,
				bubbles: true,
				cancelable: true,
			});
			trigger(view).dispatchEvent(repeat);
			expect(repeat.defaultPrevented).toBe(true);
			await frames();
			expect(isOpen(menu)).toBe(false);
			expect(view.emitted("select")).toHaveLength(1);
		},
	);

	it(
		"dropdown-menu/enter-runs checks a checkbox or a radio item with Enter, once, and closes the menu",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "checkable");
			const menu = await open(view);
			await userEvent.keyboard("{Enter}");
			await closed(menu);
			expect(item(menu, "Show archived").getAttribute("aria-checked")).toBe("true");
			expect(view.emitted("checkedChange")).toEqual([[true]]);

			// A key held from before runs nothing: it repeats, and only a new press runs an item.
			await open(view);
			item(menu, "Show archived").focus();
			const held = new KeyboardEvent("keydown", {
				key: "Enter",
				repeat: true,
				bubbles: true,
				cancelable: true,
			});
			item(menu, "Show archived").dispatchEvent(held);
			await frames();
			expect(isOpen(menu)).toBe(true);
			expect(item(menu, "Show archived").getAttribute("aria-checked")).toBe("true");

			item(menu, "Date modified").focus();
			await userEvent.keyboard("{Enter}");
			await closed(menu);
			expect(item(menu, "Date modified").getAttribute("aria-checked")).toBe("true");
			expect(item(menu, "Name").getAttribute("aria-checked")).toBe("false");
			expect(view.emitted("valueChange")).toEqual([["date"]]);
			expect(view.emitted("select").map(([name]) => name)).toEqual(["archived", "date"]);
			expect(view.emitted("close")).toEqual([["select"], ["select"]]);
		},
	);

	it(
		"dropdown-menu/space-on-checkable keeps the menu open for a checkable item, and runs a plain one",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "checkable");
			const menu = await open(view);
			await userEvent.keyboard("[Space]");
			await frames();
			expect(isOpen(menu)).toBe(true);
			expect(item(menu, "Show archived").getAttribute("aria-checked")).toBe("true");
			await userEvent.click(item(menu, "Date modified"));
			await frames();
			expect(isOpen(menu)).toBe(true);
			expect(item(menu, "Date modified").getAttribute("aria-checked")).toBe("true");
			await userEvent.keyboard("[Space]");
			expect(item(menu, "Date modified").getAttribute("aria-checked")).toBe("true");

			const plain = await mountScenario(DropdownMenuCase, "default");
			const actions = await open(plain);
			await userEvent.keyboard("[Space]");
			await closed(actions);
			expect(plain.emitted("select").map(([name]) => name)).toEqual(["edit"]);
		},
	);

	it(
		"dropdown-menu/escape closes it with focus in it or on its trigger, and gives focus to the trigger",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			await userEvent.keyboard("{ArrowDown}{Escape}");
			await closed(menu);
			expect(focused()).toBe("trigger");
			await open(view);
			trigger(view).focus();
			await userEvent.keyboard("{Escape}");
			await closed(menu);
			expect(focused()).toBe("trigger");
			expect(view.emitted("close")).toEqual([["escape"], ["escape"]]);
		},
	);

	it(
		"dropdown-menu/contain-escape closes the menu and leaves the Dialog around it open",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "dialog");
			const dialog = view.container.querySelector("dialog")!;
			await expect.poll(() => dialog.open).toBe(true);
			const menu = await open(view);
			await userEvent.keyboard("{Escape}");
			await closed(menu);
			await frames();
			expect(dialog.open).toBe(true);
			expect(view.emitted("dialogClose")).toEqual([]);
			expect(focused()).toBe("trigger");
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => view.emitted("dialogClose")).toEqual([["escape"]]);
		},
	);

	it(
		"dropdown-menu/tab-closes moves on from the trigger with Tab, and lands on it with Shift+Tab",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			await userEvent.tab();
			await closed(menu);
			expect(focused()).toBe("after");
			await open(view);
			await userEvent.tab({ shift: true });
			await closed(menu);
			expect(focused()).toBe("trigger");
			expect(view.emitted("close")).toEqual([["tab"], ["tab"]]);
		},
	);

	it(
		"dropdown-menu/light-dismiss closes on a press outside, and leaves focus where people pressed",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			await userEvent.click(byId(view, "before"));
			await closed(menu);
			expect(focused()).toBe("before");
			expect(view.emitted("close")).toEqual([["outside"]]);
		},
	);

	it(
		"dropdown-menu/focus-trigger-first gives focus to the trigger and closes the menu before the item runs",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			await open(view);
			await userEvent.click(item(menuOf(view), "Edit"));
			expect(view.emitted("select")).toEqual([["edit", "trigger", false]]);
			await open(view);
			await userEvent.keyboard("{ArrowDown}{Enter}");
			expect(view.emitted("select").at(-1)).toEqual(["duplicate", "trigger", false]);
		},
	);

	it(
		"dropdown-menu/disabled-focusable keeps a disabled item in reach of the arrows and typing",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			const archive = item(menu, "Archive");
			expect(archive.getAttribute("aria-disabled")).toBe("true");
			expect(archive.hasAttribute("disabled")).toBe(false);
			await userEvent.keyboard("{ArrowDown}{ArrowDown}");
			expect(focused()).toBe("Archive");
		},
	);

	it(
		"dropdown-menu/disabled-inert does nothing on Enter, Space or a click, and stays open",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			item(menu, "Archive").focus();
			await userEvent.keyboard("{Enter}");
			await userEvent.keyboard("[Space]");
			// `force`, since Playwright waits for an `aria-disabled` element to be enabled.
			await userEvent.click(item(menu, "Archive"), { force: true });
			await frames();
			expect(isOpen(menu)).toBe(true);
			expect(view.emitted("select")).toEqual([]);

			const checkable = await mountScenario(DropdownMenuCase, "checkable");
			const options = await open(checkable);
			item(options, "Size").focus();
			await userEvent.keyboard("{Enter}");
			await userEvent.click(item(options, "Size"), { force: true });
			await frames();
			expect(isOpen(options)).toBe(true);
			expect(item(options, "Size").getAttribute("aria-checked")).toBe("false");
			expect(checkable.emitted("select")).toEqual([]);
		},
	);

	it(
		"dropdown-menu/select-event fires once each time an item runs, from any key or pointer",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "checkable");
			const menu = await open(view);
			await userEvent.click(item(menu, "Show archived"));
			await userEvent.keyboard("[Space]");
			item(menu, "Name").focus();
			await userEvent.keyboard("{Enter}");
			await closed(menu);
			expect(view.emitted("select").map(([name]) => name)).toEqual([
				"archived",
				"archived",
				"name",
			]);
		},
	);

	it(
		"dropdown-menu/tooltip-yields keeps its trigger's Tooltip closed while the menu is open",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "tooltip");
			const tooltip = byId(view, "trigger-tooltip");
			byId(view, "before").focus();
			await userEvent.tab();
			await expect.poll(() => isOpen(tooltip)).toBe(true);
			await userEvent.keyboard("{Enter}");
			const menu = menuOf(view);
			await settled(menu);
			expect(isOpen(tooltip)).toBe(false);
			await userEvent.keyboard("{Escape}");
			await closed(menu);
			expect(view.emitted("close")).toEqual([["escape"]]);
		},
	);

	it(
		"dropdown-menu/tooltip-quiet-on-return keeps the Tooltip closed on the focus the menu gives back",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "tooltip");
			const tooltip = byId(view, "trigger-tooltip");
			const menu = await open(view);
			await userEvent.keyboard("{Escape}");
			await closed(menu);
			expect(focused()).toBe("trigger");
			await frames();
			await new Promise((resolve) => setTimeout(resolve, 300));
			expect(isOpen(tooltip)).toBe(false);
		},
	);

	it(
		"dropdown-menu/controllable opens and closes with open, which follows every close, each with its reason",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "driven");
			const menu = menuOf(view);
			// A press on the page's own button would close the menu as a press outside, so the test
			// clicks them from script.
			byId(view, "set-open").click();
			await settled(menu);
			byId(view, "set-closed").click();
			await closed(menu);
			expect(view.emitted("close")).toEqual([]);

			const press = {
				escape: () => userEvent.keyboard("{Escape}"),
				outside: () => userEvent.click(byId(view, "before")),
				select: () => userEvent.click(item(menu, "Edit")),
				tab: () => userEvent.tab(),
				trigger: () => userEvent.click(trigger(view)),
				closed: async () => {
					const other = document.createElement("div");
					other.popover = "auto";
					document.body.append(other);
					other.showPopover();
					other.remove();
				},
			};
			for (const [reason, close] of Object.entries(press)) {
				await userEvent.click(trigger(view));
				await settled(menu);
				await close();
				await closed(menu);
				await expect.poll(() => view.emitted("close").at(-1)).toEqual([reason]);
			}
			expect(view.emitted("close")).toHaveLength(6);
			expect(view.emitted("openChange")).toEqual([
				[true],
				[false],
				...Object.keys(press).flatMap(() => [[true], [false]]),
			]);
		},
	);

	it("dropdown-menu/checked-controllable works bound and unbound", interactive, async () => {
		const bound = await mountScenario(DropdownMenuCase, "checkable");
		let menu = await open(bound);
		await userEvent.click(item(menu, "Show archived"));
		await userEvent.click(item(menu, "Date modified"));
		expect(bound.emitted("checkedChange")).toEqual([[true]]);
		expect(bound.emitted("valueChange")).toEqual([["date"]]);
		await bound.unmount();

		const unbound = await mountScenario(DropdownMenuCase, "unbound");
		menu = await open(unbound);
		expect(item(menu, "Name").getAttribute("aria-checked")).toBe("false");
		await userEvent.click(item(menu, "Show archived"));
		await userEvent.click(item(menu, "Date modified"));
		await expect.poll(() => item(menu, "Show archived").getAttribute("aria-checked")).toBe("true");
		await expect.poll(() => item(menu, "Date modified").getAttribute("aria-checked")).toBe("true");
		await userEvent.click(item(menu, "Name"));
		await expect.poll(() => item(menu, "Name").getAttribute("aria-checked")).toBe("true");
		expect(item(menu, "Date modified").getAttribute("aria-checked")).toBe("false");
	});

	it(
		"dropdown-menu/root-attributes puts attributes, classes and listeners on the menu and each item",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "attributes");
			const menu = menuOf(view);
			expect(menu.classList.contains("mine")).toBe(true);
			expect(menu.dataset.testid).toBe("actions-menu");
			for (const [id, role, testid] of [
				["plain-item", "menuitem", "plain"],
				["checkbox-item", "menuitemcheckbox", "checkbox"],
				["radio-item", "menuitemradio", "radio"],
			]) {
				const element = menu.querySelector<HTMLElement>(`[id="${id}"]`);
				expect(element?.getAttribute("role")).toBe(role);
				expect(element?.dataset.testid).toBe(testid);
			}
			expect(menu.querySelector('[id="plain-item"]')!.classList.contains("item-class")).toBe(true);
			expect(menu.querySelector('[id="separator"]')!.getAttribute("role")).toBe("separator");
			await userEvent.click(trigger(view));
			await expect.poll(() => view.emitted("heard")).toEqual([[]]);
		},
	);

	it(
		"dropdown-menu/fallback-position places it with a script, below its trigger's start edge",
		interactive,
		async () => {
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			expect(menu.dataset.side).toBe("bottom");
			expect(menu.style.left).not.toBe("");
			const box = menu.getBoundingClientRect();
			const anchor = trigger(view).getBoundingClientRect();
			expect(box.left).toBeCloseTo(anchor.left, 0);
			expect(box.top).toBeCloseTo(anchor.bottom + GAP, 0);
		},
	);

	it(
		"dropdown-menu/flips lines it up with the start edge in RTL, and keeps the edge after a flip",
		interactive,
		async () => {
			document.documentElement.dir = "rtl";
			const view = await mountScenario(DropdownMenuCase, "default");
			const menu = await open(view);
			const anchor = trigger(view).getBoundingClientRect();
			expect(menu.getBoundingClientRect().right).toBeCloseTo(anchor.right, 0);
			await userEvent.keyboard("{Escape}");
			await closed(menu);
			document.documentElement.removeAttribute("dir");

			// Too little room below, so it opens above, with the same edge.
			await page.viewport(SCREEN.width, 330);
			await open(view);
			expect(menu.dataset.side).toBe("top");
			const above = trigger(view).getBoundingClientRect();
			expect(menu.getBoundingClientRect().left).toBeCloseTo(above.left, 0);
			expect(menu.getBoundingClientRect().bottom).toBeCloseTo(above.top - GAP, 0);
		},
	);

	it(
		"dropdown-menu/follows-direction puts the mark at the inline start and the shortcut at the inline end",
		interactive,
		async () => {
			document.documentElement.dir = "rtl";
			const view = await mountScenario(DropdownMenuCase, "checkable");
			const menu = await open(view);
			const archived = item(menu, "Show archived");
			const part = (name: string) =>
				archived.querySelector<HTMLElement>(`[data-slot="${name}"]`)!.getBoundingClientRect();
			expect(part("mark").left).toBeGreaterThan(part("label").right - 1);
			expect(part("shortcut").right).toBeLessThan(part("label").left + 1);
		},
	);

	it(
		"dropdown-menu/fits-screen scrolls its items at 320 × 256, and keeps its scroll as the page moves",
		interactive,
		async () => {
			await page.viewport(320, 256);
			const view = await mountScenario(DropdownMenuCase, "long");
			const menu = menuOf(view);
			trigger(view).scrollIntoView({ block: "center", inline: "center" });
			await userEvent.click(trigger(view));
			await settled(menu);
			// The first placement scrolls the page to the trigger, and the menu is placed again after it.
			await frames();
			const inside = () => {
				const box = menu.getBoundingClientRect();
				const { clientWidth, clientHeight } = document.documentElement;
				return (
					box.left >= EDGE - 0.5 &&
					box.right <= clientWidth - EDGE + 0.5 &&
					box.top >= -0.5 &&
					box.bottom <= clientHeight + 0.5
				);
			};
			expect(inside()).toBe(true);
			expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
			await userEvent.keyboard("{End}");
			expect(focused()).toBe("Sweden");
			const last = item(menu, "Sweden").getBoundingClientRect();
			const box = menu.getBoundingClientRect();
			expect(last.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
			expect(last.top).toBeGreaterThanOrEqual(box.top - 0.5);
			expect(menu.scrollTop).toBeGreaterThan(0);

			// It keeps its place in its items as the page moves.
			menu.scrollTop = 120;
			window.dispatchEvent(new Event("resize"));
			await frames();
			expect(menu.scrollTop).toBe(120);
		},
	);
});
