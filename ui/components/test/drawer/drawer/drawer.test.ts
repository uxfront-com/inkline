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

import DrawerCase from "./DrawerCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const SCREEN = { width: 1000, height: 700 };
const EDGES = ["start", "end", "top", "bottom"] as const;

// The test page loads no styles, and the recipe places a drawer and hides a closed one. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
const extra = document.createElement("style");
extra.textContent = ".tall { height: 60rem; }";
beforeAll(async () => {
	await page.viewport(SCREEN.width, SCREEN.height);
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
	document.head.append(extra);
});
afterEach(async () => {
	document.documentElement.removeAttribute("dir");
	await page.viewport(SCREEN.width, SCREEN.height);
});
afterAll(() => {
	sheet?.remove();
	extra.remove();
});

type Page = Pick<View, "container">;
const panels = (view: Page) => [...view.container.querySelectorAll("dialog")];
const drawer = (view: Page) => panels(view)[0]!;
const slot = (view: Page, name: string) =>
	drawer(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);
const byId = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`:is(button, input, a, p)#${id}`)!;
const focused = () => document.activeElement;
/** Enough for a drawer that was going to ask or to close to have done it. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

/** Waits until the drawer has stopped sliding, in or out. */
const still = (view: Page) =>
	expect.poll(() => drawer(view).getAnimations({ subtree: true })).toEqual([]);

/** Opens the drawer from its button, as people do. */
async function open(view: Page) {
	byId(view, "opener").focus();
	await userEvent.keyboard("{Enter}");
	await expect.poll(() => drawer(view).matches(":modal")).toBe(true);
	await still(view);
}

/** The drawer has closed, and has left the screen too. */
async function gone(view: Page) {
	await expect.poll(() => drawer(view).open).toBe(false);
	await expect.poll(() => getComputedStyle(drawer(view)).display).toBe("none");
}

/** Whether all of an element is on the screen. */
function onScreen(element: Element) {
	const { left, right, top, bottom, width } = element.getBoundingClientRect();
	return width > 0 && left >= 0 && right <= innerWidth && top >= 0 && bottom <= innerHeight;
}

/** Presses at one point and lets go at another, each on what's under it. */
function press(from: [number, number], to = from) {
	const at = ([clientX, clientY]: [number, number], type: string) =>
		document
			.elementFromPoint(clientX, clientY)!
			.dispatchEvent(
				new MouseEvent(type, { clientX, clientY, bubbles: true, cancelable: true, composed: true }),
			);
	at(from, "mousedown");
	at(to, "mouseup");
	at(to, "click");
}

describeTargets("drawer/drawer", () => {
	it("drawer/deterministic-dom renders its parts in order, with ids made from its own", async () => {
		const view = await mountScenario(DrawerCase, "default");
		expect(drawer(view).id).toBe("filters");
		expect(slot(view, "title")?.id).toBe("filters-title");
		expect(slot(view, "description")?.id).toBe("filters-description");
		const parts = [...drawer(view).querySelectorAll("[data-slot]")].map((part) =>
			part.getAttribute("data-slot"),
		);
		expect(parts.filter((part) => part !== "label" && part !== "leading")).toEqual([
			"header",
			"title",
			"close",
			"description",
			"body",
			"actions",
		]);
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["default", "bare", "options"]) {
			const view = await mountScenario(DrawerCase, scenario);
			await view.expectParity(scenario);
			expect(drawer(view).open).toBe(false);
			await view.unmount();
		}
	});

	it("drawer/deterministic-dom changes no element as it opens", interactive, async () => {
		const view = await mountScenario(DrawerCase, "default");
		const before = [...drawer(view).querySelectorAll("*")];
		await open(view);
		await view.expectParity("open");
		expect(before.every((element) => drawer(view).contains(element))).toBe(true);
	});

	it("drawer/data-attributes mirrors its side and its size", async () => {
		const view = await mountScenario(DrawerCase, "default");
		expect(drawer(view).dataset).toMatchObject({ side: "end", size: "md" });
		await view.unmount();
		const options = await mountScenario(DrawerCase, "options");
		expect(drawer(options).dataset).toMatchObject({ side: "start", size: "lg" });
	});

	it("drawer/root-attributes puts classes and attributes on the dialog", async () => {
		const view = await mountScenario(DrawerCase, "default");
		expect(drawer(view).classList.contains("drawer")).toBe(true);
		expect(drawer(view).classList.contains("mine")).toBe(true);
		expect(drawer(view).getAttribute("data-testid")).toBe("filters-drawer");
		expect(drawer(view).hasAttribute("title")).toBe(false);
	});

	it("drawer/named names it by its title", async () => {
		const view = await mountScenario(DrawerCase, "default");
		expect(drawer(view).getAttribute("aria-labelledby")).toBe("filters-title");
		expect(slot(view, "title")?.localName).toBe("h2");
	});

	it("drawer/described links its description, and nothing when it has none", async () => {
		const view = await mountScenario(DrawerCase, "default");
		expect(drawer(view).getAttribute("aria-describedby")).toBe("filters-description");
		await view.unmount();
		const bare = await mountScenario(DrawerCase, "bare");
		expect(drawer(bare).hasAttribute("aria-describedby")).toBe(false);
	});

	it("drawer/close-button is a Button named Close, or by its closeLabel", async () => {
		const view = await mountScenario(DrawerCase, "default");
		expect(slot(view, "close")?.localName).toBe("button");
		expect(slot(view, "close")?.textContent?.trim()).toBe("Close");
		await view.unmount();
		const bare = await mountScenario(DrawerCase, "bare");
		expect(slot(bare, "close")?.textContent?.trim()).toBe("Dismiss");
	});

	it("drawer/close-button asks with its reason", interactive, async () => {
		const view = await mountScenario(DrawerCase, "default");
		await open(view);
		await userEvent.click(slot(view, "close")!);
		await gone(view);
		expect(view.emitted("close")).toEqual([["drawer", "close-button", ""]]);
	});

	it("drawer/native-element opens a native dialog with showModal", interactive, async () => {
		const view = await mountScenario(DrawerCase, "default");
		expect(drawer(view).localName).toBe("dialog");
		await open(view);
		expect(drawer(view).matches(":modal")).toBe(true);
	});

	it("drawer/role-and-name is found by its role and title", interactive, async () => {
		const view = await mountScenario(DrawerCase, "default");
		await open(view);
		await expect.element(view.getByRole("dialog", { name: "Filters" })).toBeVisible();
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("drawer/hidden-when-closed has no box and no role while it's closed", async () => {
		const view = await mountScenario(DrawerCase, "default");
		expect(getComputedStyle(drawer(view)).display).toBe("none");
		expect(view.getByRole("dialog").query()).toBeNull();
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("drawer/initial-focus moves to the body's first control", interactive, async () => {
		const view = await mountScenario(DrawerCase, "default");
		await open(view);
		expect(focused()).toBe(byId(view, "owner"));
	});

	it("drawer/initial-focus moves to the marked element", interactive, async () => {
		const view = await mount(DrawerCase, { props: { scenario: "long" } });
		await open(view);
		expect(focused()).toBe(byId(view, "first"));
	});

	it("drawer/return-focus gives focus back to the opener", interactive, async () => {
		const view = await mountScenario(DrawerCase, "default");
		await open(view);
		await userEvent.click(byId(view, "show"));
		await gone(view);
		expect(focused()).toBe(byId(view, "opener"));
	});

	it("drawer/return-focus gives it back when a Dialog on top closes too", interactive, async () => {
		const view = await mount(DrawerCase, { props: { scenario: "nested" } });
		await open(view);
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => panels(view)[1]!.matches(":modal")).toBe(true);
		await userEvent.keyboard("{Enter}");
		await gone(view);
		expect(panels(view)[1]!.open).toBe(false);
		expect(focused()).toBe(byId(view, "opener"));
	});

	it("drawer/escape asks to close, with its reason", interactive, async () => {
		const view = await mountScenario(DrawerCase, "default");
		await open(view);
		await userEvent.keyboard("{Escape}");
		await gone(view);
		expect(view.emitted("close")).toEqual([["drawer", "escape", ""]]);
	});

	it("drawer/escape asks on the browser's own close request", interactive, async () => {
		const view = await mount(DrawerCase, { props: { refuses: true } });
		await open(view);
		drawer(view).dispatchEvent(new Event("cancel", { cancelable: true }));
		await expect.poll(() => view.emitted("close")).toEqual([["drawer", "escape", ""]]);
		expect(drawer(view).open).toBe(true);
	});

	it("drawer/layered closes only the Dialog on top, then the drawer", interactive, async () => {
		const view = await mount(DrawerCase, { props: { scenario: "nested" } });
		await open(view);
		await userEvent.keyboard("{Enter}");
		const dialog = panels(view)[1]!;
		await expect.poll(() => dialog.matches(":modal")).toBe(true);
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => dialog.open).toBe(false);
		expect(drawer(view).matches(":modal")).toBe(true);
		expect(focused()).toBe(byId(view, "discard"));
		await userEvent.keyboard("{Escape}");
		await gone(view);
		expect(focused()).toBe(byId(view, "opener"));
		expect(view.emitted("close")).toEqual([
			["dialog", "escape", ""],
			["drawer", "escape", ""],
		]);
	});

	it(
		"drawer/backdrop-dismiss asks when a press starts and ends on the backdrop",
		interactive,
		async () => {
			const view = await mount(DrawerCase, { props: { refuses: true } });
			await open(view);
			// At the end of a page read left to right, so the backdrop is on the left.
			const backdrop: [number, number] = [4, 4];
			const { left, top } = slot(view, "title")!.getBoundingClientRect();
			const inside: [number, number] = [left + 2, top + 2];
			press(inside);
			press(inside, backdrop);
			press(backdrop, inside);
			await settle();
			expect(view.emitted("close")).toEqual([]);
			press(backdrop);
			await expect.poll(() => view.emitted("close")).toEqual([["drawer", "backdrop", ""]]);
		},
	);

	it("drawer/controllable stays open when its owner refuses", interactive, async () => {
		const view = await mount(DrawerCase, { props: { refuses: true } });
		await open(view);
		await userEvent.keyboard("{Escape}");
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => view.emitted("close")).toHaveLength(2);
		expect(drawer(view).matches(":modal")).toBe(true);
	});

	it("drawer/controllable says so when the browser closes it anyway", interactive, async () => {
		const view = await mountScenario(DrawerCase, "default");
		await open(view);
		drawer(view).close();
		await expect.poll(() => view.emitted("close")).toEqual([["drawer", "closed", ""]]);
		// `open` followed, so it opens again.
		await open(view);
	});

	it("drawer/form-actions asks with the button's value", interactive, async () => {
		const view = await mount(DrawerCase, { props: { scenario: "form", refuses: true } });
		await open(view);
		await userEvent.click(view.getByRole("button", { name: "Keep", exact: true }));
		await expect.poll(() => view.emitted("close")).toEqual([["drawer", "action", "keep"]]);
		expect(drawer(view).open).toBe(true);
	});

	it("drawer/dev-warnings warns when it has no title", interactive, async () => {
		allowConsole(/has no title/, "The case renders a drawer with no title on purpose.");
		await mount(DrawerCase, { props: { title: " " } });
		await expect
			.poll(
				() => capturedConsole().filter(({ message }) => message.includes("has no title")).length,
			)
			.toBe(1);
	});

	it("drawer/edges puts each side on its edge, in both directions", interactive, async () => {
		for (const dir of ["ltr", "rtl"]) {
			document.documentElement.dir = dir;
			for (const side of EDGES) {
				const view = await mount(DrawerCase, { props: { side } });
				await open(view);
				const { left, right, top, bottom, width, height } = drawer(view).getBoundingClientRect();
				const touches = {
					left: left === 0,
					right: right === innerWidth,
					top: top === 0,
					bottom: bottom === innerHeight,
				};
				const across = side === "top" || side === "bottom";
				const onLeft = (side === "start") === (dir === "ltr");
				expect(touches, `${side} in ${dir}`).toEqual({
					left: across || onLeft,
					right: across || !onLeft,
					top: side !== "bottom",
					bottom: side !== "top",
				});
				expect(across ? height < innerHeight : width === 320).toBe(true);
				await view.unmount();
			}
		}
	});

	it("drawer/scroll-lock holds the page still, and keeps the edge", interactive, async () => {
		const view = await mount(DrawerCase, { props: { scenario: "nested" } });
		const root = () => {
			const { overflowY, scrollbarGutter } = getComputedStyle(document.documentElement);
			return `${overflowY} ${scrollbarGutter}`;
		};
		expect(root()).not.toContain("hidden");
		await open(view);
		expect(root()).toBe("hidden auto");
		// The Dialog's recipe keeps the scrollbar's space, where a drawer can't be drawn.
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => panels(view)[1]!.matches(":modal")).toBe(true);
		expect(root()).toBe("hidden auto");
		const { right } = drawer(view).getBoundingClientRect();
		expect(right).toBe(innerWidth);
	});

	it("drawer/fits-screen fits 320 by 256, and scrolls one way", interactive, async () => {
		await page.viewport(320, 256);
		for (const side of EDGES) {
			const view = await mount(DrawerCase, { props: { scenario: "long", side } });
			await open(view);
			const body = slot(view, "body")!;
			byId(view, "last").scrollIntoView();
			expect(body.scrollTop, side).toBeGreaterThan(0);
			for (const part of [slot(view, "title")!, slot(view, "close")!, byId(view, "last")]) {
				expect(onScreen(part), side).toBe(true);
			}
			for (const part of [drawer(view), body]) {
				expect(part.scrollWidth, side).toBeLessThanOrEqual(part.clientWidth);
			}
			await view.unmount();
		}
	});

	it("drawer/opens-at-start shows the start of long content", interactive, async () => {
		await page.viewport(390, 700);
		for (const side of EDGES) {
			const view = await mount(DrawerCase, { props: { scenario: "long", side } });
			await open(view);
			const body = slot(view, "body")!;
			expect(body.scrollHeight, side).toBeGreaterThan(body.clientHeight);
			expect(body.scrollTop + drawer(view).scrollTop, side).toBe(0);
			expect(onScreen(byId(view, "first")), side).toBe(true);
			await view.unmount();
		}
	});
});
