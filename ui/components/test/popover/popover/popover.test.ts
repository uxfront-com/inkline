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

import { connectPopover, disconnectPopover } from "../../../src/components/popover/layer";
import PopoverCase from "./PopoverCase.uf.tsx";

/** The space a popover keeps from the screen's edge, and its gap to its trigger, in pixels. */
const EDGE = 16;
const GAP = 8;
const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe places and hides the popover. Spec files share a page,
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
const byId = (view: Page, id: string) => view.container.querySelector<HTMLElement>(`[id="${id}"]`)!;
const panel = (view: Page, id = "filters") =>
	view.container.querySelector<HTMLElement>(`[role="dialog"][id="${id}"]`)!;
const part = (element: HTMLElement, name: string) =>
	element.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const isOpen = (element: HTMLElement) => element.matches(":popover-open");
const focused = () => document.activeElement?.id;
const expanded = (view: Page, id = "trigger") => byId(view, id).getAttribute("aria-expanded");

/** Waits until the popover is open and placed, and focus has moved in. */
async function settled(element: HTMLElement) {
	await expect.poll(() => element.getAttribute("data-state")).toBe("open");
	await expect.poll(() => element.hasAttribute("data-side")).toBe(true);
	await expect.poll(() => element.contains(document.activeElement)).toBe(true);
}

async function open(view: Page, { trigger = "trigger", id = "filters" } = {}) {
	await userEvent.click(byId(view, trigger));
	await settled(panel(view, id));
	return panel(view, id);
}

const closed = (element: HTMLElement) =>
	expect.poll(() => element.getAttribute("data-state")).toBe("closed");

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/** Whether a box is inside the screen, less the space a popover keeps from its edge. */
function expectInsideScreen(element: HTMLElement) {
	const box = element.getBoundingClientRect();
	const { clientWidth, clientHeight } = document.documentElement;
	expect(box.left).toBeGreaterThanOrEqual(EDGE - 0.5);
	expect(box.top).toBeGreaterThanOrEqual(EDGE - 0.5);
	expect(box.right).toBeLessThanOrEqual(clientWidth - EDGE + 0.5);
	expect(box.bottom).toBeLessThanOrEqual(clientHeight - EDGE + 0.5);
}

/** Whether two elements' boxes overlap. */
function overlap(a: HTMLElement, b: HTMLElement) {
	const one = a.getBoundingClientRect();
	const two = b.getBoundingClientRect();
	return (
		one.left < two.right - 0.5 &&
		two.left < one.right - 0.5 &&
		one.top < two.bottom - 0.5 &&
		two.top < one.bottom - 0.5
	);
}

describeTargets("popover/popover", () => {
	it("popover/native-popover opens and closes with no script of Inkline's", async () => {
		const view = await mountScenario(PopoverCase, "default");
		const element = panel(view);
		expect(element.popover).toBe("auto");
		expect(isOpen(element)).toBe(false);

		await userEvent.click(byId(view, "trigger"));
		await expect.poll(() => isOpen(element)).toBe(true);
		await userEvent.click(part(element, "close"));
		await expect.poll(() => isOpen(element)).toBe(false);

		await userEvent.click(byId(view, "trigger"));
		await expect.poll(() => isOpen(element)).toBe(true);
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => isOpen(element)).toBe(false);
	});

	it("popover/deterministic-dom renders the same on every target, and opening it adds nothing", async () => {
		const view = await mountScenario(PopoverCase, "default");
		const element = panel(view);
		expect(element.localName).toBe("div");
		expect(element.getAttribute("aria-labelledby")).toBe("filters-title");
		expect(part(element, "title").id).toBe("filters-title");
		const tags = () => [...element.querySelectorAll("*")].map((child) => child.localName);
		const before = tags();
		await userEvent.click(byId(view, "trigger"));
		await expect.poll(() => isOpen(element)).toBe(true);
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
				"text",
				"marked",
				"attributes",
				"pair",
				"nested",
				"dialog",
			]) {
				const view = await mountScenario(PopoverCase, scenario);
				await view.expectParity(scenario);
				expect(isOpen(panel(view))).toBe(false);
				await view.unmount();
			}
		},
	);

	it("popover/named and popover/role-and-name make it a dialog, found by its title", async () => {
		const view = await mountScenario(PopoverCase, "default");
		await userEvent.click(byId(view, "trigger"));
		await expect.element(view.getByRole("dialog", { name: "Filters" })).toBeVisible();
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("popover/hidden-when-closed keeps a closed one out of the accessibility tree", async () => {
		const view = await mountScenario(PopoverCase, "default");
		expect(panel(view).getClientRects()).toHaveLength(0);
		await expect.element(view.locator).toHaveAriaTree(`
      - button "Before"
      - button "Filters"
      - button "After"
    `);
	});

	it("popover/non-modal leaves the page around it working", interactive, async () => {
		const view = await mountScenario(PopoverCase, "default");
		const element = await open(view);
		expect(element.hasAttribute("aria-modal")).toBe(false);
		expect(view.container.querySelector("[inert]")).toBeNull();
		for (const id of ["first", "second", "after"]) {
			expect(focused()).toBe(id);
			await userEvent.tab();
		}
		expect(isOpen(element)).toBe(true);
	});

	it("popover/close-button is a visible Button with its label", async () => {
		const view = await mountScenario(PopoverCase, "default");
		await userEvent.click(byId(view, "trigger"));
		const close = view.getByRole("button", { name: "Close" });
		await expect.element(close).toBeVisible();
		const { width, height } = close.element().getBoundingClientRect();
		expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
		await view.unmount();

		const options = await mountScenario(PopoverCase, "options");
		await userEvent.click(byId(options, "trigger"));
		await expect.element(options.getByRole("button", { name: "Done" })).toBeVisible();
	});

	it(
		"popover/data-attributes mirrors its state and placement, and marks its parts",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "default");
			const element = panel(view);
			expect(element.dataset.state).toBe("closed");
			expect(element.dataset.placement).toBe("bottom");
			for (const name of ["header", "title", "close", "body", "arrow"]) {
				expect(part(element, name)).not.toBeNull();
			}
			await open(view);
			await userEvent.keyboard("{Escape}");
			await closed(element);
			await view.unmount();
			const options = await mountScenario(PopoverCase, "options");
			expect(panel(options).dataset.placement).toBe("end");
			expect(part(panel(options), "arrow")).toBeNull();
		},
	);

	it(
		"popover/root-attributes puts classes, attributes and listeners on the popover",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "attributes");
			const element = panel(view);
			expect(element.classList.contains("mine")).toBe(true);
			expect(element.classList.contains("popover")).toBe(true);
			expect(element.dataset.testid).toBe("filters-popover");
			await open(view);
			expect(view.emitted("heard")).toEqual([[]]);
		},
	);

	it("popover/trigger-expanded keeps it on the trigger that opened it", interactive, async () => {
		const view = await mountScenario(PopoverCase, "pair");
		expect([expanded(view), expanded(view, "again")]).toEqual(["false", "false"]);
		const element = await open(view, { trigger: "again" });
		expect([expanded(view), expanded(view, "again")]).toEqual(["false", "true"]);
		const from = byId(view, "again").getBoundingClientRect();
		const to = element.getBoundingClientRect();
		expect(to.x + to.width / 2).toBeCloseTo(from.x + from.width / 2, 0);
		await userEvent.keyboard("{Escape}");
		await closed(element);
		expect([expanded(view), expanded(view, "again")]).toEqual(["false", "false"]);
		expect(focused()).toBe("again");
		await open(view);
		expect([expanded(view), expanded(view, "again")]).toEqual(["true", "false"]);
	});

	it(
		"popover/initial-focus goes to the marked control, or the first in its body, or the close button",
		interactive,
		async () => {
			for (const [scenario, id] of [
				["marked", "second"],
				["default", "first"],
			] as const) {
				const view = await mountScenario(PopoverCase, scenario);
				await open(view);
				expect(focused()).toBe(id);
				await view.unmount();
			}
			const view = await mountScenario(PopoverCase, "text");
			const element = await open(view);
			expect(document.activeElement).toBe(part(element, "close"));
		},
	);

	it(
		"popover/return-focus goes back to the trigger, and not after a press outside",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "default");
			const element = await open(view);
			await userEvent.keyboard("{Escape}");
			await closed(element);
			expect(focused()).toBe("trigger");

			await open(view);
			await userEvent.click(part(element, "close"));
			await closed(element);
			expect(focused()).toBe("trigger");

			await open(view);
			await userEvent.click(byId(view, "after"));
			await closed(element);
			await frames();
			expect(focused()).toBe("after");
		},
	);

	it(
		"popover/return-focus goes back when it leaves the page while it's open",
		interactive,
		async () => {
			const view = await mount(PopoverCase, { props: { shown: true, open: false } });
			await open(view);
			await view.rerender({ shown: false, open: false });
			await view.expectParity("gone");
			expect(panel(view)).toBeNull();
			await expect.poll(focused).toBe("trigger");
			expect(expanded(view)).toBe("false");
		},
	);

	it("popover/return-focus leaves focus your code moved as it closed", interactive, async () => {
		const view = await mountScenario(PopoverCase, "default");
		const element = await open(view);
		element.hidePopover();
		byId(view, "after").focus();
		await closed(element);
		await frames();
		expect(focused()).toBe("after");
	});

	it(
		"popover/escape closes it, with focus in it, on its trigger or elsewhere on the page",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "default");
			for (const id of ["first", "trigger", "after"]) {
				const element = await open(view);
				byId(view, id).focus();
				await userEvent.keyboard("{Escape}");
				await closed(element);
			}
			expect(view.emitted("close")).toEqual([["escape"], ["escape"], ["escape"]]);
		},
	);

	it(
		"popover/contain-escape closes a Tooltip, the popover and the dialog around it one at a time",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "dialog");
			const dialog = byId(view, "dialog") as HTMLDialogElement;
			// A dialog that takes `Escape` itself, as one that asks before it closes does.
			dialog.addEventListener("keydown", (event) => {
				if (event.key !== "Escape") {
					return;
				}
				event.preventDefault();
				dialog.close();
			});
			dialog.showModal();
			await userEvent.click(byId(view, "trigger"));
			const element = panel(view);
			await settled(element);
			const tooltip = byId(view, "guests-tooltip");
			byId(view, "trigger").focus();
			byId(view, "guests").focus();
			await userEvent.tab({ shift: true });
			await userEvent.tab();
			await expect.poll(() => isOpen(tooltip)).toBe(true);
			const layers = () => [isOpen(tooltip), isOpen(element), dialog.open];
			expect(layers()).toEqual([true, true, true]);
			await userEvent.keyboard("{Escape}");
			await frames();
			expect(layers()).toEqual([false, true, true]);
			await userEvent.keyboard("{Escape}");
			await frames();
			expect(layers()).toEqual([false, false, true]);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => dialog.open).toBe(false);
		},
	);

	it(
		"popover/contain-escape keeps the dialog open with focus on another of its parts or on itself",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "dialog");
			const dialog = byId(view, "dialog") as HTMLDialogElement;
			dialog.tabIndex = -1;
			const line = byId(view, "line");
			line.tabIndex = -1;
			dialog.addEventListener("keydown", (event) => {
				if (event.key === "Escape") {
					dialog.close();
				}
			});
			dialog.showModal();
			const element = panel(view);
			for (const target of [line, dialog]) {
				await userEvent.click(byId(view, "trigger"));
				await settled(element);
				target.focus();
				await userEvent.keyboard("{Escape}");
				await closed(element);
				expect(dialog.open).toBe(true);
			}
			// The dialog takes the popover with it.
			await userEvent.click(byId(view, "trigger"));
			await settled(element);
			dialog.close();
			await closed(element);
			expect(view.emitted("close")).toEqual([["escape"], ["escape"], ["closed"]]);
		},
	);

	it(
		"popover/contain-escape keeps the key from the page around it, with focus in it or on its trigger",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "default");
			const heard: Array<string> = [];
			view.container.addEventListener("keydown", (event) => heard.push(event.key));
			for (const id of ["first", "trigger"]) {
				const element = await open(view);
				byId(view, id).focus();
				await userEvent.keyboard("{Escape}");
				await closed(element);
				expect(heard).not.toContain("Escape");
			}
			// Closed, it leaves the key alone.
			await userEvent.keyboard("{Escape}");
			expect(heard).toContain("Escape");
		},
	);

	it(
		"popover/light-dismiss closes it on a press outside, and not on one that starts inside",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "default");
			const element = await open(view);
			await userEvent.click(byId(view, "filters-title"));
			await frames();
			expect(isOpen(element)).toBe(true);
			await userEvent.dragAndDrop(byId(view, "filters-title"), byId(view, "before"));
			await frames();
			expect(isOpen(element)).toBe(true);
			await userEvent.click(byId(view, "before"));
			await closed(element);
		},
	);

	it(
		"popover/one-at-a-time closes any other one, unless it opened from inside that one",
		interactive,
		async () => {
			const pair = await mountScenario(PopoverCase, "pair");
			const filters = await open(pair);
			await open(pair, { trigger: "sort", id: "sorting" });
			await closed(filters);
			await pair.unmount();

			const view = await mountScenario(PopoverCase, "nested");
			const outer = await open(view);
			const inner = await open(view, { trigger: "inner", id: "people" });
			expect(isOpen(outer)).toBe(true);
			// Each key, and each close button, is the one on top's.
			await userEvent.keyboard("{Escape}");
			await closed(inner);
			expect(isOpen(outer)).toBe(true);
			expect(focused()).toBe("inner");
			await open(view, { trigger: "inner", id: "people" });
			await userEvent.click(part(inner, "close"));
			await closed(inner);
			expect(isOpen(outer)).toBe(true);
			await open(view, { trigger: "inner", id: "people" });
			byId(view, "trigger").focus();
			await userEvent.keyboard("{Escape}");
			await closed(inner);
			expect(isOpen(outer)).toBe(true);
			expect(view.emitted("close")).toEqual([]);
		},
	);

	it("popover/controllable fires close with each reason", interactive, async () => {
		const view = await mountScenario(PopoverCase, "default");
		const element = await open(view);
		const reasons: Array<[string, () => Promise<void> | void]> = [
			["escape", () => userEvent.keyboard("{Escape}")],
			["outside", () => userEvent.click(byId(view, "after"))],
			["close-button", () => userEvent.click(part(element, "close"))],
			["trigger", () => userEvent.click(byId(view, "trigger"))],
			["closed", () => element.hidePopover()],
			// From a button of yours in it, which isn't a press outside.
			["closed", () => userEvent.click(byId(view, "first"))],
		];
		byId(view, "first").addEventListener("pointerup", () => {
			element.hidePopover();
		});
		for (const [index, [reason, close]] of reasons.entries()) {
			if (index > 0) {
				await open(view);
			}
			await close();
			await closed(element);
			await expect.poll(() => view.emitted("close").at(-1)).toEqual([reason]);
		}
		expect(view.emitted("close")).toHaveLength(reasons.length);
		expect(view.emitted("openChange")).toEqual(reasons.flatMap(() => [[true], [false]]));
	});

	it("popover/controllable says trigger for each of its triggers", interactive, async () => {
		const view = await mountScenario(PopoverCase, "pair");
		const element = await open(view);
		await userEvent.click(byId(view, "again"));
		await closed(element);
		expect(view.emitted("close")).toEqual([["trigger"]]);
	});

	it(
		"popover/controllable opens and closes with open, which fires no close",
		interactive,
		async () => {
			const view = await mount(PopoverCase, { props: { scenario: "driven", open: true } });
			const element = panel(view);
			await settled(element);
			expect(expanded(view)).toBe("true");
			byId(view, "set-closed").click();
			await closed(element);
			expect(isOpen(element)).toBe(false);
			expect(expanded(view)).toBe("false");
			byId(view, "set-open").click();
			await settled(element);
			expect(expanded(view)).toBe("true");
			await userEvent.keyboard("{Escape}");
			await closed(element);
			expect(view.emitted("close")).toEqual([["escape"]]);
		},
	);

	it(
		"popover/points-at-trigger puts the arrow across from the trigger's center, after a flip too",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "default");
			const trigger = byId(view, "trigger");
			const element = await open(view);
			const gapTo = () => {
				const arrow = part(element, "arrow").getBoundingClientRect();
				const from = trigger.getBoundingClientRect();
				return arrow.x + arrow.width / 2 - (from.x + from.width / 2);
			};
			expect(element.dataset.side).toBe("bottom");
			expect(gapTo()).toBeCloseTo(0, 0);
			expect(part(element, "arrow").getBoundingClientRect().bottom).toBeCloseTo(
				element.getBoundingClientRect().top + 1,
				0,
			);
			// No room below, so it flips while it's open, and then slides off center at the left edge.
			trigger.style.cssText = "position: fixed; left: 24px; bottom: 24px";
			await expect.poll(() => element.dataset.side).toBe("top");
			expect(gapTo()).toBeCloseTo(0, 0);
			expect(element.getBoundingClientRect().left).toBe(EDGE);
			expect(part(element, "arrow").getBoundingClientRect().top).toBeCloseTo(
				element.getBoundingClientRect().bottom - 1,
				0,
			);
		},
	);

	it(
		"popover/follows-direction mirrors start and end, and its close button",
		interactive,
		async () => {
			for (const [dir, placement, side] of [
				["ltr", "start", "left"],
				["ltr", "end", "right"],
				["rtl", "start", "right"],
				["rtl", "end", "left"],
			] as const) {
				document.documentElement.dir = dir;
				const view = await mount(PopoverCase, { props: { placement } });
				const element = await open(view);
				expect(element.dataset.side).toBe(side);
				const box = element.getBoundingClientRect();
				const from = byId(view, "trigger").getBoundingClientRect();
				expect(side === "left" ? from.left - box.right : box.left - from.right).toBeCloseTo(GAP, 0);
				const close = part(element, "close").getBoundingClientRect();
				expect(close.x > box.x + box.width / 2).toBe(dir === "ltr");
				await view.unmount();
			}
		},
	);

	for (const [width, height] of [
		[320, 568],
		[1000, 500],
	] as const) {
		for (const placement of ["bottom", "start"] as const) {
			it(
				`popover/fits-screen and popover/flips keep tall content on a ${width} by ${height} screen, at ${placement}`,
				interactive,
				async () => {
					await page.viewport(width, height);
					const view = await mount(PopoverCase, { props: { scenario: "tall", placement } });
					const trigger = byId(view, "trigger");
					trigger.style.cssText = "position: fixed; z-index: 1; left: 40%; top: 40%";
					const element = await open(view);
					expectInsideScreen(element);
					expect(overlap(element, trigger)).toBe(false);
					const body = part(element, "body");
					expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
					expect(part(element, "title").getBoundingClientRect().top).toBeGreaterThan(0);

					// It keeps its place in the body as the page moves.
					body.scrollTop = 120;
					trigger.style.top = "42%";
					await frames();
					window.dispatchEvent(new Event("resize"));
					await frames();
					expect(body.scrollTop).toBe(120);
				},
			);
		}
	}

	it("popover/top-layer is above the page, and inside a box that clips", interactive, async () => {
		const view = await mountScenario(PopoverCase, "default");
		view.container.style.cssText =
			"overflow: hidden; height: 260px; position: relative; z-index: 0";
		const element = await open(view);
		const { x, bottom } = element.getBoundingClientRect();
		expect(bottom).toBeGreaterThan(view.container.getBoundingClientRect().bottom);
		expect(element.contains(document.elementFromPoint(x + 20, bottom - 4))).toBe(true);
		view.container.removeAttribute("style");
	});

	it(
		"popover/fallback-position is placed by the same script where CSS has no anchors",
		interactive,
		async () => {
			const view = await mountScenario(PopoverCase, "default");
			const element = await open(view);
			expect(getComputedStyle(element).getPropertyValue("position-area")).toBe("none");
			const from = byId(view, "trigger").getBoundingClientRect();
			expect(element.getBoundingClientRect().top - from.bottom).toBeCloseTo(GAP, 0);
		},
	);

	it("follows its placement and its arrow while it's open", interactive, async () => {
		const view = await mount(PopoverCase, { props: { scenario: "driven" } });
		const element = await open(view);
		expect(element.dataset.side).toBe("bottom");
		byId(view, "set-end").click();
		await expect.poll(() => element.dataset.side).toBe("right");
		expect(element.dataset.placement).toBe("end");
		expect(part(element, "arrow")).not.toBeNull();
		byId(view, "set-top").click();
		await expect.poll(() => element.dataset.side).toBe("top");
		expect(element.dataset.placement).toBe("top");
		expect(part(element, "arrow")).toBeNull();
	});

	it("takes over one that its trigger opened before the script ran", interactive, async () => {
		const view = await mountScenario(PopoverCase, "default");
		const element = panel(view);
		disconnectPopover(element);
		byId(view, "trigger").removeAttribute("aria-expanded");
		element.removeAttribute("data-side");
		await userEvent.click(byId(view, "trigger"));
		expect(isOpen(element)).toBe(true);
		expect(element.hasAttribute("data-side")).toBe(false);
		connectPopover(element);
		await settled(element);
		expect(expanded(view)).toBe("true");
		expect(focused()).toBe("first");
	});

	it("keeps focus already inside when the script takes over", interactive, async () => {
		const view = await mountScenario(PopoverCase, "default");
		const element = panel(view);
		disconnectPopover(element);
		await userEvent.click(byId(view, "trigger"));
		byId(view, "second").focus();
		connectPopover(element);
		await frames();
		expect(focused()).toBe("second");
	});

	it("stays open on an Escape that cancels a word being composed", interactive, async () => {
		const view = await mountScenario(PopoverCase, "default");
		const element = await open(view);
		const press = (isComposing: boolean) =>
			byId(view, "first").dispatchEvent(
				new KeyboardEvent("keydown", {
					key: "Escape",
					bubbles: true,
					cancelable: true,
					isComposing,
				}),
			);
		press(true);
		await frames();
		expect(isOpen(element)).toBe(true);
		press(false);
		await closed(element);
	});

	it("popover/dev-warnings warns when it has no title", interactive, async () => {
		const warning = /\[IPopover\] has no title/;
		allowConsole(warning, "The case has no title.");
		await mount(PopoverCase, { props: { title: " " } });
		await expect
			.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
			.toHaveLength(1);
	});
});
