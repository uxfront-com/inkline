import { allowConsole, describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type {} from "@vitest/browser-playwright";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";

import ContextMenuCase from "./ContextMenuCase.uf.tsx";

/** The space a menu keeps from the screen's edge, and its gap to the thing a key opens it on. */
const EDGE = 8;
const GAP = 4;
/** How long a finger is held to open it, and how long after a press its click can come. */
const HOLD = 500;
const LIFT = 300;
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

const SCREEN = { width: 1000, height: 800 };
beforeAll(() => page.viewport(SCREEN.width, SCREEN.height));
afterEach(async () => {
	document.documentElement.removeAttribute("dir");
	getSelection()?.removeAllRanges();
	scrollTo(0, 0);
	await page.viewport(SCREEN.width, SCREEN.height);
});

/** An element by its id, and not an Angular host that has the same one. */
const byId = (id: string) =>
	document.querySelector<HTMLElement>(
		`:is(button, a, input, ul, li, p, div, span, dialog)[id="${id}"]`,
	)!;
const menu = (id = "file-menu") =>
	document.querySelector<HTMLElement>(`[role="menu"][id="${id}"]`)!;
const isOpen = (id?: string) => menu(id).matches(":popover-open");
const openMenus = () =>
	Array.from(document.querySelectorAll('[role="menu"]:popover-open'), ({ id }) => id);
const itemsOf = (element: HTMLElement) =>
	Array.from(element.querySelectorAll<HTMLElement>('[role^="menuitem"]'));
/** An item by its label. */
const item = (label: string, id?: string) =>
	itemsOf(menu(id)).find(
		(element) => element.querySelector('[data-slot="label"]')?.textContent?.trim() === label,
	)!;
/** The label of the item that has focus, or the id of what else has it. */
const focused = () => {
	const active = document.activeElement;
	return active?.matches('[role^="menuitem"]')
		? active.querySelector('[data-slot="label"]')?.textContent?.trim()
		: active?.id;
};
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/** A real right-click, which opens the menu and moves focus in. */
async function rightClick(id: string, position?: { x: number; y: number }) {
	await userEvent.click(byId(id), { button: "right", position });
}
/** Where the next `contextmenu` is, on the screen. */
const pointed = () =>
	new Promise<{ x: number; y: number }>((resolve) =>
		addEventListener("contextmenu", ({ clientX: x, clientY: y }) => resolve({ x, y }), {
			once: true,
			capture: true,
		}),
	);
async function open(id = "report", name?: string) {
	await rightClick(id);
	await expect.poll(() => isOpen(name)).toBe(true);
	await expect.poll(() => menu(name).contains(document.activeElement)).toBe(true);
	await expect.poll(() => menu(name).hasAttribute("data-side")).toBe(true);
}

interface PressOptions {
	x?: number;
	y?: number;
	shiftKey?: boolean;
	pointerType?: string;
	button?: number;
	isPrimary?: boolean;
}

// Presses a real mouse can't make here: the order Windows sends events in, a finger, or a point the
// thing isn't at.
function pointer(type: string, target: Element, options: PressOptions = {}) {
	const { x = 300, y = 300, ...rest } = options;
	return target.dispatchEvent(
		new PointerEvent(type, {
			button: 0,
			isPrimary: true,
			pointerType: "touch",
			clientX: x,
			clientY: y,
			bubbles: true,
			cancelable: true,
			...rest,
		}),
	);
}

/** Says whether the browser's own menu was left to open. */
function contextmenu(target: Element, { x = 300, y = 300, shiftKey }: PressOptions = {}) {
	return target.dispatchEvent(
		new MouseEvent("contextmenu", {
			clientX: x,
			clientY: y,
			shiftKey,
			bubbles: true,
			cancelable: true,
		}),
	);
}

/** A right-click with `contextmenu` on the press, or once the button has lifted, as on Windows. */
function press(target: Element, options: PressOptions = {}, windows = false) {
	const mouse = { pointerType: "mouse", button: 2, ...options };
	pointer("pointerdown", target, mouse);
	if (windows) {
		pointer("pointerup", target, mouse);
	}
	const native = contextmenu(target, options);
	if (!windows) {
		pointer("pointerup", target, mouse);
	}
	return native;
}

/** The mouse events and the click that a tap ends with. */
function lift(target: Element) {
	pointer("pointerup", target);
	const init = { bubbles: true, cancelable: true };
	const moved = target.dispatchEvent(new MouseEvent("mousedown", init));
	target.dispatchEvent(new MouseEvent("click", init));
	return moved;
}

function key(target: Element, name: string, init: KeyboardEventInit = {}) {
	return target.dispatchEvent(
		new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }),
	);
}

/** Its start corner, once it's where it's going. */
async function expectAt(left: number, top: number, { rtl = false, id = "file-menu" } = {}) {
	await expect
		.poll(() => {
			const box = menu(id).getBoundingClientRect();
			return [Math.round(rtl ? box.right : box.left), Math.round(box.top)];
		})
		.toEqual([Math.round(left), Math.round(top)]);
}
/** Whether all of an element is on the screen, `EDGE` from each side. */
function onScreen(element: Element, edge = EDGE) {
	const { left, top, right, bottom } = element.getBoundingClientRect();
	const { clientWidth, clientHeight } = document.documentElement;
	// Half a pixel for rounding.
	const slack = 0.5;
	return (
		left >= edge - slack &&
		top >= edge - slack &&
		right <= clientWidth - edge + slack &&
		bottom <= clientHeight - edge + slack
	);
}

// The browser's debugging protocol makes a real touch. It counts from the outer page's corner, and
// the test page is in a frame, which can be scaled.
function outer(element: Element) {
	const { left, top, width, height } = element.getBoundingClientRect();
	const frame = window.frameElement as HTMLElement | null;
	const box = frame?.getBoundingClientRect();
	const scale = frame && box ? box.width / frame.offsetWidth : 1;
	return {
		x: (box?.left ?? 0) + (left + width / 2) * scale,
		y: (box?.top ?? 0) + (top + height / 2) * scale,
	};
}
const touch = (
	type: "touchStart" | "touchMove" | "touchEnd",
	touchPoints: Array<{ x: number; y: number }>,
) => cdp().send("Input.dispatchTouchEvent", { type, touchPoints });
async function withTouch(run: () => Promise<void>) {
	await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true });
	try {
		await run();
	} finally {
		await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
	}
}

describeTargets("context-menu/context-menu", () => {
	it(
		"renders each scenario the same on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of ["default", "options", "canvas", "nested", "long"]) {
				const view = await mountScenario(ContextMenuCase, scenario);
				await view.expectParity(scenario);
				expect(openMenus()).toEqual([]);
				await view.unmount();
			}
		},
	);

	it("context-menu/manual-popover is a popover the browser never closes by itself", async () => {
		await mountScenario(ContextMenuCase, "default");
		expect(menu().popover).toBe("manual");
	});

	it("context-menu/hidden-when-closed isn't in the accessibility tree while it's closed", async () => {
		await mountScenario(ContextMenuCase, "default");
		expect(getComputedStyle(menu()).display).toBe("none");
		expect(page.getByRole("menu").query()).toBeNull();
		expect(page.getByRole("menuitem").query()).toBeNull();
	});

	it("context-menu/named has its label as its name", async () => {
		await mountScenario(ContextMenuCase, "default");
		expect(menu().getAttribute("aria-label")).toBe("File actions");
	});

	it("context-menu/contrast draws the shortcut and the destructive item in their own colors", async () => {
		await mountScenario(ContextMenuCase, "default");
		// A token the stylesheet doesn't define would leave each in its parent's color.
		const colorOf = (selector: string) => getComputedStyle(menu().querySelector(selector)!).color;
		const item = colorOf("[role=menuitem]:not([data-destructive])");
		const root = getComputedStyle(document.documentElement);
		expect(root.getPropertyValue("--color--gray-650")).not.toBe("");
		expect(root.getPropertyValue("--color--error-600")).not.toBe("");
		expect(colorOf('[data-slot="shortcut"]')).not.toBe(item);
		expect(colorOf("[data-destructive]")).not.toBe(item);
	});

	it("context-menu/menu-role is a menu, with items, groups and separators in it", async () => {
		await mountScenario(ContextMenuCase, "default");
		expect(menu().localName).toBe("div");
		// Angular's hosts sit between, with no role of their own.
		const roles = Array.from(menu().querySelectorAll("[role]"), (part) =>
			part.getAttribute("role"),
		);
		expect(new Set(roles)).toEqual(new Set(["menuitem", "group", "menuitemcheckbox", "separator"]));
	});

	it(
		"context-menu/shared-items finds the open menu and the Dropdown Menu's items by role and name",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await open();
			await expect.element(page.getByRole("menu", { name: "File actions" })).toBeVisible();
			await expect.element(page.getByRole("menuitem", { name: "Rename" })).toBeVisible();
			await expect.element(page.getByRole("group", { name: "View" })).toBeVisible();
			await expect.element(page.getByRole("menuitemcheckbox", { name: "Show grid" })).toBeVisible();
			await expect.element(page.getByRole("separator")).toBeVisible();
			await userEvent.keyboard("{End}");
			expect(focused()).toBe("Delete file");
			await userEvent.keyboard("{ArrowDown}");
			expect(focused()).toBe("Open");
			await userEvent.keyboard("sh");
			expect(focused()).toBe("Show grid");
			await userEvent.click(item("Show grid"));
			await expect.poll(() => item("Show grid").getAttribute("aria-checked")).toBe("true");
			expect(isOpen()).toBe(true);
		},
	);

	it(
		"context-menu/shared-items runs a checkbox item with Enter right after the right-click",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			press(byId("report"));
			item("Show grid").focus();
			await userEvent.keyboard("{Enter}");
			expect(isOpen()).toBe(false);
			await expect.poll(() => item("Show grid").getAttribute("aria-checked")).toBe("true");
		},
	);

	it(
		"context-menu/claims-nothing adds no role, name or aria-haspopup to its area or its things",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			const attributes = (id: string) => byId(id).getAttributeNames().sort();
			const before = [attributes("files"), attributes("report-row")];
			await open("report-text");
			expect([
				attributes("files"),
				attributes("report-row").filter((name) => name !== "data-context-open"),
			]).toEqual(before);
		},
	);

	it("context-menu/deterministic-dom adds no elements as it opens", interactive, async () => {
		await mountScenario(ContextMenuCase, "default");
		const tags = () => Array.from(menu().querySelectorAll("*"), (part) => part.localName);
		const before = tags();
		await open();
		await frames();
		expect(tags()).toEqual(before);
	});

	it(
		"context-menu/data-attributes says whether it's open with data-state",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			expect(menu().dataset.state).toBe("closed");
			await open();
			await expect.poll(() => menu().dataset.state).toBe("open");
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => menu().dataset.state).toBe("closed");
		},
	);

	it(
		"context-menu/root-attributes puts classes, attributes and listeners on the menu",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "options");
			expect(menu().dataset.testid).toBe("menu");
			for (const name of ["my-menu", "context-menu", "dropdown-menu"]) {
				expect(menu().classList.contains(name)).toBe(true);
			}
			await open();
			await expect.poll(() => view.emitted("heard")).toHaveLength(1);
		},
	);

	it("context-menu/right-click opens on a thing's text", interactive, async () => {
		const view = await mountScenario(ContextMenuCase, "default");
		await open("report-text");
		expect(view.emitted("open")).toEqual([["report"]]);
	});

	it(
		"context-menu/right-click cancels the browser's menu, with contextmenu on the press or after it",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await frames();
			expect(press(byId("report-text"))).toBe(false);
			expect(isOpen()).toBe(true);
			expect(press(byId("photo-text"), {}, true)).toBe(false);
			expect(view.emitted("open")).toEqual([["report"], ["photo"]]);
			// On a link, a button and a checkbox too.
			for (const id of ["report", "photo-more", "pick"]) {
				expect(press(byId(id))).toBe(false);
			}
		},
	);

	it(
		"context-menu/right-click leaves a contextmenu the page has already handled alone",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			byId("report").addEventListener("contextmenu", (event) => event.preventDefault());
			await rightClick("report");
			await frames();
			expect(isOpen()).toBe(false);
		},
	);

	it(
		"context-menu/leaves-text leaves a text field and editable text to the browser",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			for (const id of ["name", "editable"]) {
				expect(press(byId(id))).toBe(true);
				byId(id).focus();
				expect(key(byId(id), "F10", { shiftKey: true })).toBe(true);
			}
			expect(isOpen()).toBe(false);
		},
	);

	it(
		"context-menu/leaves-text leaves text selected before the press to the browser, and no other thing",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			getSelection()?.selectAllChildren(byId("report-text"));
			expect(press(byId("report-text"))).toBe(true);
			expect(press(byId("photo-text"))).toBe(false);
		},
	);

	it(
		"context-menu/leaves-text opens when the right-click is what selected the text, as in Safari",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			const text = byId("report-text");
			text.addEventListener("pointerdown", () => getSelection()?.selectAllChildren(text));
			expect(press(text)).toBe(false);
			expect(getSelection()?.isCollapsed ?? true).toBe(true);
			expect(press(text)).toBe(false);
		},
	);

	it(
		"context-menu/leaves-outside leaves the browser's menu outside its area and between its things",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			expect(press(byId("after"))).toBe(true);
			expect(press(byId("space"))).toBe(true);
			expect(isOpen()).toBe(false);
		},
	);

	it(
		"context-menu/leaves-outside leaves the browser's menu on a thing's own open menu",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await userEvent.click(byId("report-more"));
			await expect.poll(() => isOpen("report-actions")).toBe(true);
			expect(press(item("Share", "report-actions"))).toBe(true);
			expect(isOpen()).toBe(false);
		},
	);

	it(
		"context-menu/leaves-outside opens anywhere in an area that is the thing",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "canvas");
			await open("canvas", "canvas-menu");
			expect(view.emitted("open")).toEqual([["drawing"]]);
			await userEvent.keyboard("{Escape}");
			expect(focused()).toBe("canvas");
		},
	);

	it(
		"context-menu/shift-leaves leaves Shift and a right-click to the browser, on Windows too",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			// Windows repeats a held Shift while the button is down.
			byId("report").addEventListener("pointerup", () =>
				key(document.body, "Shift", { shiftKey: true }),
			);
			expect(press(byId("report"), { shiftKey: true })).toBe(true);
			expect(press(byId("report"), { shiftKey: true }, true)).toBe(true);
			expect(isOpen()).toBe(false);
		},
	);

	// Runs on Astro too, which has no script, so the browser's own menu is what people always get.
	it("context-menu/before-script leaves the browser's menu until it mounts, and once it's gone", async () => {
		const view = await mountScenario(ContextMenuCase, "default");
		const area = byId("files").cloneNode(true) as HTMLElement;
		await view.unmount();
		document.body.append(area);
		try {
			expect(press(area.querySelector("#report")!)).toBe(true);
		} finally {
			area.remove();
		}
	});

	it(
		"context-menu/keyboard-opens opens with Shift+F10 and the Menu key, once for each press",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await frames();
			for (const keys of ["{Shift>}{F10}{/Shift}", "{ContextMenu}"]) {
				byId("photo").focus();
				await userEvent.keyboard(keys);
				await expect.poll(() => isOpen()).toBe(true);
				expect(focused()).toBe("Open");
				// Where the browser sends `contextmenu` as well, it comes to the item that has focus.
				expect(contextmenu(document.activeElement!)).toBe(false);
				await userEvent.keyboard("{Escape}");
				expect(focused()).toBe("photo");
			}
			expect(view.emitted("open")).toEqual([["photo"], ["photo"]]);
		},
	);

	it(
		"context-menu/keyboard-opens leaves other keys, and those keys outside its area, to the page",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			expect(key(byId("report"), "F10")).toBe(true);
			for (const modifier of ["ctrlKey", "altKey", "metaKey"]) {
				expect(key(byId("report"), "F10", { shiftKey: true, [modifier]: true })).toBe(true);
			}
			expect(key(byId("after"), "ContextMenu")).toBe(true);
			expect(isOpen()).toBe(false);
		},
	);

	it(
		"context-menu/keyboard-opens opens under the thing for a screen reader's request, after any press",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			const link = byId("report");
			const mouse = { pointerType: "mouse" };
			const presses: Array<() => void> = [
				() => {},
				() => {
					pointer("pointerdown", link, mouse);
					pointer("pointerup", link, mouse);
				},
				() => {
					pointer("pointerdown", link);
					pointer("pointerup", link);
				},
				() => {
					pointer("pointerdown", link);
					pointer("pointercancel", link);
				},
				() => {
					press(link);
					menu().hidePopover();
				},
				() => press(byId("space")),
			];
			for (const act of presses) {
				act();
				await wait(LIFT + 50);
				// At the event's own point, which isn't where it goes.
				expect(contextmenu(link, { x: 500, y: 500, shiftKey: true })).toBe(false);
				const { left, bottom } = link.getBoundingClientRect();
				await expectAt(left, bottom + GAP);
				menu().hidePopover();
			}
		},
	);

	it("context-menu/long-press opens for a real finger", interactive, async () => {
		const view = await mountScenario(ContextMenuCase, "default");
		await withTouch(async () => {
			const at = outer(byId("report"));
			await touch("touchStart", [at]);
			await expect.poll(() => isOpen(), { timeout: 3000 }).toBe(true);
			await touch("touchEnd", []);
			await wait(LIFT + 100);
			// Lifting follows no link, runs no item and leaves it open.
			expect(isOpen()).toBe(true);
			expect(view.emitted("followed")).toEqual([]);
			expect(view.emitted("select")).toEqual([]);
			expect(view.emitted("open")).toEqual([["report"]]);
			expect(focused()).toBe("Open");
		});
	});

	it("context-menu/long-press opens after 500ms with a finger and a pen", interactive, async () => {
		await mountScenario(ContextMenuCase, "default");
		await frames();
		for (const pointerType of ["touch", "pen"]) {
			const start = performance.now();
			pointer("pointerdown", byId("report"), { pointerType });
			await wait(HOLD - 150);
			expect(isOpen()).toBe(false);
			await expect.poll(() => isOpen(), { interval: 10 }).toBe(true);
			expect(performance.now() - start).toBeGreaterThanOrEqual(HOLD);
			await expectAt(300, 300);
			pointer("pointerup", byId("report"), { pointerType });
			menu().hidePopover();
		}
	});

	it(
		"context-menu/long-press never opens for a held mouse, a short tap, a second finger or a text field",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await frames();
			const link = byId("report");
			const presses: Array<() => void> = [
				() => pointer("pointerdown", link, { pointerType: "mouse" }),
				() => {
					pointer("pointerdown", link);
					pointer("pointerup", link);
				},
				() => {
					pointer("pointerdown", link);
					pointer("pointerdown", link, { isPrimary: false });
				},
				() => pointer("pointerdown", byId("name")),
			];
			for (const act of presses) {
				act();
				await wait(HOLD + 50);
				expect(isOpen()).toBe(false);
			}
			expect(view.emitted("open")).toEqual([]);
		},
	);

	it(
		"context-menu/long-press opens once where the browser sends contextmenu for it too",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await frames();
			const link = byId("report");
			pointer("pointerdown", link);
			await expect.poll(() => isOpen()).toBe(true);
			expect(contextmenu(link)).toBe(false);
			pointer("pointerup", link);
			pointer("pointerdown", link);
			contextmenu(link);
			await wait(HOLD + 50);
			expect(view.emitted("open")).toHaveLength(2);
		},
	);

	it(
		"context-menu/scroll-opens-nothing opens nothing for a real finger that scrolls",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await withTouch(async () => {
				const { x, y } = outer(byId("folder"));
				await touch("touchStart", [{ x, y }]);
				for (const by of [8, 20, 40]) {
					await touch("touchMove", [{ x, y: y - by }]);
				}
				await wait(HOLD + 100);
				await touch("touchEnd", []);
			});
			await frames();
			expect(view.emitted("open")).toEqual([]);
		},
	);

	it(
		"context-menu/scroll-opens-nothing opens nothing past 10px, and still opens within it",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			const link = byId("report");
			pointer("pointerdown", link);
			pointer("pointermove", link, { y: 311 });
			await wait(HOLD + 50);
			expect(isOpen()).toBe(false);
			pointer("pointerdown", link);
			pointer("pointermove", link, { y: 309 });
			await wait(HOLD + 50);
			expect(isOpen()).toBe(true);
		},
	);

	it(
		"context-menu/lift-does-nothing runs no item under the finger, and the next tap runs one",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await frames();
			pointer("pointerdown", byId("report"));
			await expect.poll(() => isOpen()).toBe(true);
			expect(lift(item("Rename"))).toBe(false);
			expect(view.emitted("select")).toEqual([]);
			expect(focused()).toBe("Open");
			pointer("pointerdown", item("Rename"));
			lift(item("Rename"));
			await expect.poll(() => view.emitted("select")).toHaveLength(1);
		},
	);

	it(
		"context-menu/lift-does-nothing hears a click that comes later, as a screen reader sends",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await frames();
			for (const end of ["pointerup", "pointercancel"]) {
				pointer("pointerdown", byId("report"));
				await expect.poll(() => isOpen()).toBe(true);
				pointer(end, byId("report"));
				await wait(LIFT + 50);
				item("Rename").click();
			}
			await expect.poll(() => view.emitted("select")).toHaveLength(2);
		},
	);

	it(
		"context-menu/lift-does-nothing does nothing more for Ctrl and a click, as on a Mac",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await frames();
			pointer("pointerdown", byId("report"), { pointerType: "mouse" });
			contextmenu(byId("report"));
			lift(byId("report"));
			await frames();
			expect(isOpen()).toBe(true);
			expect(view.emitted("followed")).toEqual([]);
		},
	);

	it(
		"context-menu/at-pointer puts its start corner at the pointer, in both directions",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			const at = pointed();
			await rightClick("report-text", { x: 5, y: 7 });
			const { x, y } = await at;
			await expectAt(x, y);
			await userEvent.keyboard("{Escape}");
			document.documentElement.dir = "rtl";
			press(byId("photo"), { x: 500, y: 300 });
			await expectAt(500, 300, { rtl: true });
		},
	);

	it(
		"context-menu/beside-focus goes under the thing with focus, lined up with its start edge",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			for (const dir of ["ltr", "rtl"]) {
				document.documentElement.dir = dir;
				byId("photo-more").focus();
				await userEvent.keyboard("{Shift>}{F10}{/Shift}");
				const { left, right, bottom } = byId("photo-more").getBoundingClientRect();
				await expectAt(dir === "rtl" ? right : left, bottom + GAP, { rtl: dir === "rtl" });
				await userEvent.keyboard("{Escape}");
			}
		},
	);

	it(
		"context-menu/on-screen stays inside the viewport at every corner, in both directions",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			const { clientWidth, clientHeight } = document.documentElement;
			for (const dir of ["ltr", "rtl"]) {
				document.documentElement.dir = dir;
				for (const x of [2, clientWidth - 2]) {
					for (const y of [2, clientHeight - 2]) {
						press(byId("report"), { x, y });
						await expect.poll(() => onScreen(menu()), { message: `${dir} ${x}, ${y}` }).toBe(true);
						// Moving it again starts from the last place, so it's closed first.
						menu().hidePopover();
						menu().style.left = "";
						menu().style.top = "";
					}
				}
			}
		},
	);

	it(
		"context-menu/on-screen flips to the other side of the pointer when only that side has room",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			press(byId("report"), { x: 900, y: 700 });
			await expect
				.poll(() => {
					const { right, bottom } = menu().getBoundingClientRect();
					return [Math.round(right), Math.round(bottom)];
				})
				.toEqual([900, 700]);
		},
	);

	it(
		"context-menu/on-screen comes back on the screen as its items change, and as the window gets smaller",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			press(byId("report"), { x: 300, y: 300 });
			await expectAt(300, 300);
			const { height } = menu().getBoundingClientRect();
			menu().hidePopover();
			// Room for the menu as it is, and none for one more item.
			const y = Math.floor(document.documentElement.clientHeight - EDGE - height);
			press(byId("report"), { x: 300, y });
			await expectAt(300, y);
			await userEvent.click(item("Show grid"));
			await expect.poll(() => item("Grid size")).toBeTruthy();
			await expect.poll(() => menu().getBoundingClientRect().height).toBeGreaterThan(height);
			await expect.poll(() => onScreen(menu())).toBe(true);
			await page.viewport(400, 500);
			await expect.poll(() => onScreen(menu())).toBe(true);
		},
	);

	it(
		"context-menu/fits-screen fits 320 × 256 at every corner, and its last item scrolls into view",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "long");
			await page.viewport(320, 256);
			for (const dir of ["ltr", "rtl"]) {
				document.documentElement.dir = dir;
				for (const [x, y] of [
					[4, 4],
					[316, 4],
					[4, 252],
					[316, 252],
					[160, 128],
				] as const) {
					press(byId("report"), { x, y });
					const message = `${dir} ${x}, ${y}`;
					await expect.poll(() => onScreen(menu()), { message }).toBe(true);
					// All the height there is, wherever people pressed.
					expect(menu().offsetHeight, message).toBe(256 - 2 * EDGE);
					await userEvent.keyboard("{End}");
					expect(focused()).toBe("Extra 20");
					expect(onScreen(document.activeElement!, 0), message).toBe(true);
					await userEvent.keyboard("{Escape}");
				}
			}
		},
	);

	it(
		"context-menu/follows-thing moves with the thing as the page scrolls",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			press(byId("folder"), { x: 300, y: 300 });
			await expectAt(300, 300);
			scrollTo(0, 60);
			await expectAt(300, 240);
		},
	);

	it(
		"context-menu/follows-thing stays where it is when the thing leaves the page",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			press(byId("folder"), { x: 300, y: 300 });
			await expectAt(300, 300);
			const row = byId("folder-row");
			const place = document.createComment("folder");
			row.replaceWith(place);
			scrollTo(0, 60);
			await wait(100);
			await expectAt(300, 300);
			// Put back, for the framework that owns it.
			place.replaceWith(row);
		},
	);

	it(
		"context-menu/thing-marked marks the thing it's open for until it closes",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			const marked = () =>
				Array.from(document.querySelectorAll("[data-context-open]"), ({ id }) => id);
			await open("report");
			expect(marked()).toEqual(["report-row"]);
			expect(getComputedStyle(byId("report-row")).outlineStyle).toBe("solid");
			press(byId("photo"));
			expect(marked()).toEqual(["photo-row"]);
			await userEvent.keyboard("{Escape}");
			expect(marked()).toEqual([]);
		},
	);

	it("context-menu/top-layer isn't clipped or covered by the page", interactive, async () => {
		await mountScenario(ContextMenuCase, "default");
		await frames();
		const cover = document.createElement("div");
		cover.style.cssText = "position: fixed; inset: 0; z-index: 2147483647; pointer-events: auto";
		document.body.append(cover);
		try {
			press(byId("report"));
			await expectAt(300, 300);
			const { left, top, width, height } = menu().getBoundingClientRect();
			const at = document.elementFromPoint(left + width / 2, top + height / 2);
			expect(menu().contains(at)).toBe(true);
		} finally {
			cover.remove();
		}
	});

	it(
		"context-menu/focus-first-item moves focus to its first item, and doesn't scroll the page",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			scrollTo(0, 50);
			await open("photo");
			expect(focused()).toBe("Open");
			expect(scrollY).toBe(50);
		},
	);

	it(
		"context-menu/focus-first-item stays on the first item when the page adds one before it",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await open("folder");
			await expect.poll(() => focused()).toBe("Expand");
			await userEvent.keyboard("{Escape}");
			// Moved from a thing that doesn't have it, too.
			await open("report");
			await expect.poll(() => focused()).toBe("Open");
			press(byId("folder"));
			await expect.poll(() => focused()).toBe("Expand");
		},
	);

	it(
		"context-menu/focus-first-item leaves focus where people put it once they press a key or point",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			const acts: Array<() => void> = [
				() => key(document.activeElement!, "ArrowDown"),
				() => pointer("pointermove", item("Rename"), { pointerType: "mouse" }),
				() => {
					pointer("pointerdown", item("Rename"));
					item("Rename").focus();
				},
			];
			for (const act of acts) {
				// `open` changes the items a moment later, on every target but one.
				press(byId("report"));
				act();
				expect(focused()).toBe("Rename");
				// Any change to the items, like one the page makes late.
				const late = document.createTextNode("");
				menu().prepend(late);
				await frames();
				expect(focused()).toBe("Rename");
				late.remove();
				menu().hidePopover();
				await wait(LIFT + 50);
			}
		},
	);

	it(
		"context-menu/focus-first-item leaves focus on an item that a tap or a screen reader checks",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			for (const tap of [true, false]) {
				pointer("pointerdown", byId("report"));
				await expect.poll(() => isOpen()).toBe(true);
				lift(byId("report"));
				await wait(LIFT + 50);
				const option = item("Show grid");
				if (tap) {
					pointer("pointerdown", option);
					pointer("pointerup", option);
				}
				option.focus();
				option.click();
				await expect.poll(() => Boolean(item("Grid size"))).toBe(tap);
				await frames();
				expect(focused()).toBe("Show grid");
				menu().hidePopover();
				await wait(LIFT + 50);
			}
		},
	);

	it(
		"context-menu/focus-first-item goes to the first item when the one with focus goes away",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await open("folder");
			await expect.poll(() => focused()).toBe("Expand");
			await userEvent.keyboard("{ArrowDown}{Home}");
			expect(focused()).toBe("Expand");
			// Its own code moves it to a thing with no such item.
			press(byId("report"));
			await expect.poll(() => item("Expand")).toBeFalsy();
			await expect.poll(() => focused()).toBe("Open");
		},
	);

	it(
		"context-menu/focus-first-item forgets the letters people typed when it moves to another thing",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await open("report");
			await userEvent.keyboard("d");
			expect(focused()).toBe("Delete file");
			press(byId("photo"));
			await userEvent.keyboard("r");
			expect(focused()).toBe("Rename");
		},
	);

	it(
		"context-menu/focus-return gives focus back to the control people pressed, with Escape and Tab",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await open("report-more");
			await userEvent.keyboard("{Escape}");
			expect(isOpen()).toBe(false);
			expect(focused()).toBe("report-more");
			await open("report");
			await userEvent.keyboard("{Tab}");
			expect(isOpen()).toBe(false);
			// `Tab` goes on from the link it gave focus back to.
			expect(focused()).toBe("report-more");
			await open("report");
			await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
			expect(focused()).toBe("report");
		},
	);

	it(
		"context-menu/focus-return gives focus back before the item's action runs",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await open("report");
			await userEvent.click(item("Rename"));
			await expect.poll(() => view.emitted("select")).toEqual([["rename", "report", false]]);
		},
	);

	it(
		"context-menu/focus-return goes to the first control that shows, from a thing's plain text",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			byId("after").focus();
			pointer("pointerdown", byId("report-text"));
			await expect.poll(() => isOpen()).toBe(true);
			pointer("pointerup", byId("report-text"));
			await userEvent.keyboard("{Escape}");
			expect(focused()).toBe("report");
			// What had focus in the thing already keeps it.
			byId("photo-more").focus();
			press(byId("photo-text"));
			await userEvent.keyboard("{Escape}");
			expect(focused()).toBe("photo-more");
		},
	);

	it(
		"context-menu/focus-return goes to the thing people right-clicked when another one's menu was open",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await userEvent.click(byId("report-more"));
			await expect.poll(() => menu("report-actions").dataset.state).toBe("open");
			// Angular tells the Dropdown Menu of its own change a frame later.
			await frames();
			expect(focused()).toBe("Share");
			press(byId("photo-text"));
			expect(openMenus()).toEqual(["file-menu"]);
			await userEvent.keyboard("{Escape}");
			expect(focused()).toBe("photo");
		},
	);

	it(
		"context-menu/focus-return never goes to a focusable element around the thing",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "focusable");
			await open("text");
			await userEvent.keyboard("{Escape}");
			expect(focused()).toBe("report");
		},
	);

	it(
		"context-menu/focus-return gives focus back to what had it before for a thing with nothing to focus",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await frames();
			byId("after").focus();
			press(byId("note"));
			await userEvent.keyboard("{Escape}");
			expect(focused()).toBe("after");
		},
	);

	it(
		"context-menu/focus-return goes to what had focus before another Context Menu, which closes first",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "two");
			await open("first", "first-menu");
			press(byId("second-area"));
			expect(openMenus()).toEqual(["second-menu"]);
			await userEvent.keyboard("{Escape}");
			expect(focused()).toBe("first");
			await expect.poll(() => view.emitted("close")).toEqual([["outside"], ["escape"]]);
		},
	);

	it(
		"context-menu/focus-return never loses focus when your code hides it or takes it off the page",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await open("report");
			menu().hidePopover();
			expect(focused()).toBe("report");
			await expect.poll(() => view.emitted("close")).toEqual([["closed"]]);
			await open("photo");
			await view.rerender({ shown: false });
			await expect.poll(() => document.querySelector('[role="menu"][id="file-menu"]')).toBeNull();
			await expect.poll(() => focused()).toBe("photo");
			expect(document.querySelector("[data-context-open]")).toBeNull();
			await frames();
			expect(view.emitted("close")).toHaveLength(1);
			await view.expectParity("removed");
		},
	);

	it(
		"context-menu/focus-return comes before the menu hides, so what gets focus can show its Tooltip",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			const tooltip = document.createElement("div");
			tooltip.popover = "manual";
			view.container.append(tooltip);
			let shown = 0;
			byId("photo").addEventListener("focus", () => {
				// The browser throws here while it's hiding another popover.
				tooltip.showPopover();
				tooltip.hidePopover();
				shown += 1;
			});
			await open("photo");
			shown = 0;
			await userEvent.keyboard("{Escape}");
			expect(shown).toBe(1);
			await open("photo");
			shown = 0;
			await view.rerender({ shown: false });
			await expect.poll(() => shown).toBe(1);
			await view.expectParity("tooltip");
		},
	);

	it(
		"context-menu/contain-escape takes the Escape that closes it, so a Dialog around it stays open",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "dialog");
			const dialog = view.container.querySelector("dialog")!;
			await expect.poll(() => dialog.open).toBe(true);
			await open("report");
			await userEvent.keyboard("{Escape}");
			expect(isOpen()).toBe(false);
			expect(focused()).toBe("report");
			// With focus elsewhere in the dialog, after your code moved it.
			await open("report");
			byId("elsewhere").focus();
			await userEvent.keyboard("{Escape}");
			expect(isOpen()).toBe(false);
			expect(focused()).toBe("report");
			await frames();
			expect(dialog.open).toBe(true);
			expect(view.emitted("dialogClose")).toEqual([]);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => view.emitted("dialogClose")).toEqual([["escape"]]);
		},
	);

	it(
		"context-menu/close-event closes with the Dialog around it, with closed",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "dialog");
			const dialog = view.container.querySelector("dialog")!;
			await expect.poll(() => dialog.open).toBe(true);
			await open("report");
			dialog.close();
			await expect.poll(() => isOpen()).toBe(false);
			await expect.poll(() => view.emitted("close")).toEqual([["closed"]]);
		},
	);

	it(
		"context-menu/light-dismiss closes on a press outside, and leaves focus there",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await open("report");
			await userEvent.click(byId("before"));
			expect(isOpen()).toBe(false);
			expect(focused()).toBe("before");
			await expect.poll(() => view.emitted("close")).toEqual([["outside"]]);
		},
	);

	it(
		"context-menu/light-dismiss stays open for a press that drifts in or out, and a second finger",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await open("report");
			await wait(LIFT + 50);
			pointer("pointerdown", byId("after"));
			pointer("pointerup", item("Open"));
			pointer("pointerdown", item("Open"));
			pointer("pointerup", byId("after"));
			pointer("pointerdown", byId("after"));
			pointer("pointerup", byId("after"), { isPrimary: false });
			expect(isOpen()).toBe(true);
			pointer("pointerup", byId("after"));
			expect(isOpen()).toBe(false);
		},
	);

	it(
		"context-menu/light-dismiss closes on a right-click that opens the browser's menu",
		interactive,
		async () => {
			await mountScenario(ContextMenuCase, "default");
			await open("report");
			expect(press(byId("space"))).toBe(true);
			expect(isOpen()).toBe(false);
		},
	);

	it("context-menu/close-event says why it closed, once it has", interactive, async () => {
		const view = await mountScenario(ContextMenuCase, "default");
		const reasons: Array<[string, () => void | Promise<void>]> = [
			["escape", () => userEvent.keyboard("{Escape}")],
			["tab", () => userEvent.keyboard("{Tab}")],
			["select", () => userEvent.click(item("Rename"))],
			["outside", () => userEvent.click(byId("before"))],
			["closed", () => menu().hidePopover()],
		];
		for (const [index, [reason, act]] of reasons.entries()) {
			await open("report");
			await act();
			await expect.poll(() => view.emitted("close")).toHaveLength(index + 1);
			expect(view.emitted("close").at(-1)).toEqual([reason]);
		}
		expect(view.emitted("closing").flat()).toEqual(reasons.map(() => false));
	});

	it(
		"context-menu/back-button closes on the browser's close request, and then stops asking for one",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			// Android's Back asks the last watcher to close, which no test browser has a button for.
			class Watcher extends EventTarget {
				destroyed = false;
				constructor() {
					super();
					watchers.push(this);
				}
				destroy() {
					this.destroyed = true;
				}
			}
			const watchers: Array<Watcher> = [];
			const browser = globalThis as { CloseWatcher?: typeof Watcher };
			const native = browser.CloseWatcher;
			browser.CloseWatcher = Watcher;
			try {
				await open("report");
				expect(watchers).toHaveLength(1);
				watchers[0]!.dispatchEvent(new Event("close"));
				expect(isOpen()).toBe(false);
				expect(focused()).toBe("report");
				expect(watchers[0]!.destroyed).toBe(true);
				await expect.poll(() => view.emitted("close")).toEqual([["closed"]]);
			} finally {
				browser.CloseWatcher = native;
			}
		},
	);

	it(
		"context-menu/open-event fires open with the thing's value before it shows",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await open("photo");
			expect(view.emitted("open")).toEqual([["photo"]]);
			expect(view.emitted("opening")).toEqual([[false]]);
		},
	);

	it(
		"context-menu/one-at-a-time moves to another thing, on its first item, and fires no close",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await frames();
			for (const windows of [false, true]) {
				press(byId("report"), {}, windows);
				key(document.activeElement!, "End");
				press(byId("photo"), { x: 200, y: 220 }, windows);
				expect(openMenus()).toEqual(["file-menu"]);
				await expectAt(200, 220);
				expect(focused()).toBe("Open");
				expect(view.emitted("open").at(-1)).toEqual(["photo"]);
			}
			await frames();
			expect(view.emitted("close")).toEqual([]);
			await userEvent.keyboard("{Escape}");
			expect(focused()).toBe("photo");
		},
	);

	it(
		"context-menu/one-at-a-time closes an open Dropdown Menu, and closes for one your code opens",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "default");
			await userEvent.click(byId("report-more"));
			await expect.poll(() => isOpen("report-actions")).toBe(true);
			press(byId("report"));
			expect(openMenus()).toEqual(["file-menu"]);
			menu("photo-actions").showPopover();
			expect(openMenus()).toEqual(["photo-actions"]);
			await expect.poll(() => view.emitted("close")).toEqual([["outside"]]);
		},
	);

	it(
		"context-menu/nested-areas opens only the innermost area's menu, and closes the outer one",
		interactive,
		async () => {
			const view = await mountScenario(ContextMenuCase, "nested");
			await open("column", "board-menu");
			press(byId("card"));
			expect(openMenus()).toEqual(["card-menu"]);
			expect(view.emitted("open")).toEqual([["todo"], ["card"]]);
			// Between the cards is the cards' own area, and no thing in it.
			expect(press(byId("gap"))).toBe(true);
			expect(openMenus()).toEqual([]);
		},
	);

	it(
		"context-menu/area-by-id finds things and areas added later, and a new area when the prop changes",
		interactive,
		async () => {
			const missing = /\[IContextMenu\] has no area/;
			allowConsole(missing, "The area comes later.");
			const view = await mount(ContextMenuCase, { props: { scenario: "late", area: "files" } });
			await view.rerender({ scenario: "late", area: "files", ready: true });
			await expect.poll(() => byId("report")).toBeTruthy();
			await view.expectParity("arrived");
			expect(press(byId("photo"))).toBe(true);
			expect(press(byId("report"))).toBe(false);
			menu().hidePopover();
			await view.rerender({ scenario: "late", ready: true, area: "other" });
			await frames();
			await view.expectParity("moved");
			// Qwik hears of a changed prop a moment later.
			await expect.poll(() => press(byId("report"))).toBe(true);
			expect(press(byId("photo"))).toBe(false);
		},
	);
});
