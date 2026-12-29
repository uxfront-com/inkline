import { describeTargets, it, mount } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import ToolbarAnatomy from "../../../src/components/toolbar/examples/ToolbarAnatomy.example.uf.tsx";
import ToolbarDisabled from "../../../src/components/toolbar/examples/ToolbarDisabled.example.uf.tsx";
import ToolbarLanguages from "../../../src/components/toolbar/examples/ToolbarLanguages.example.uf.tsx";
import ToolbarMenus from "../../../src/components/toolbar/examples/ToolbarMenus.example.uf.tsx";
import ToolbarPlayground from "../../../src/components/toolbar/examples/ToolbarPlayground.example.uf.tsx";
import ToolbarSelection from "../../../src/components/toolbar/examples/ToolbarSelection.example.uf.tsx";
import ToolbarVertical from "../../../src/components/toolbar/examples/ToolbarVertical.example.uf.tsx";
import ToolbarWrapping from "../../../src/components/toolbar/examples/ToolbarWrapping.example.uf.tsx";
import { at, press, pressEach, ready, resize, tabBack, useToolbarPage } from "../page";

const interactive = { requires: ["interactivity"] } as const;
/** The narrowest page WCAG 1.4.10 asks about, in CSS pixels. */
const NARROW = 320;
const MIN_TARGET = 24;

useToolbarPage();

const boxes = (view: View) => [
	...view.container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
];
const status = (view: View) => view.container.querySelector('[role="status"]')!.textContent.trim();
const bar = (view: View) => view.container.querySelector('[role="toolbar"]');
const isOff = () => document.activeElement!.getAttribute("aria-disabled") === "true";

describeTargets("toolbar/toolbar-examples", () => {
	for (const [name, example] of Object.entries({
		ToolbarAnatomy,
		ToolbarDisabled,
		ToolbarLanguages,
		ToolbarMenus,
		ToolbarPlayground,
		ToolbarSelection,
		ToolbarVertical,
		ToolbarWrapping,
	})) {
		it(`toolbar/wraps: every tool in ${name} is in sight at 320 pixels`, async () => {
			await resize(NARROW);
			const view = await mount(example);
			view.container.style.display = "block";
			view.container.style.width = "auto";
			if (name === "ToolbarSelection" && view.target !== "astro") {
				await expect
					.poll(() => {
						if (!bar(view)) {
							boxes(view)[0]!.click();
						}
						return bar(view);
					})
					.not.toBeNull();
			}
			const tools = [
				...view.container.querySelectorAll<HTMLElement>(
					'.toolbar :is(button, a, select, [data-slot="item"])',
				),
			].filter(
				(tool) =>
					!tool.closest("[popover]") &&
					tool.checkVisibility({ visibilityProperty: true, opacityProperty: true }),
			);
			if (name !== "ToolbarSelection" || view.target !== "astro") {
				expect(tools.length).toBeGreaterThanOrEqual(3);
			}
			for (const tool of tools) {
				const { left, right, width, height } = tool.getBoundingClientRect();
				expect(left, tool.textContent).toBeGreaterThanOrEqual(0);
				expect(right, tool.textContent).toBeLessThanOrEqual(NARROW);
				expect(Math.min(width, height), tool.textContent).toBeGreaterThanOrEqual(MIN_TARGET);
			}
			const { scrollWidth, clientWidth } = document.documentElement;
			expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
			await expect.element(view.locator).toHaveNoAxeViolations();
		});
	}

	it(
		"toolbar/announce-arrival and toolbar/leaving-focus: the bar comes with a selection, and hands focus to the list",
		interactive,
		async () => {
			const view = await mount(ToolbarSelection);
			const list = () => view.container.querySelector("ul");
			const [first, second] = boxes(view);
			first!.focus();
			expect(bar(view)).toBeNull();
			await press(" ");
			await expect.poll(() => status(view)).toBe("1 selected. The actions are before the list.");
			await ready(view);
			expect(document.activeElement).toBe(first);
			second!.click();
			await expect.poll(() => status(view)).toContain("2 selected");

			first!.focus();
			expect(await tabBack()).toBe("Move");
			expect(await press("End")).toBe("Clear");
			await press("Enter");
			await expect.poll(() => bar(view)).toBeNull();
			await expect.poll(() => document.activeElement).toBe(list());
			expect(status(view)).toBe("None selected.");
			await expect.poll(() => boxes(view).map((box) => box.checked)).toEqual([false, false, false]);

			// Archive, held down, archives the one that's selected and presses nothing after.
			boxes(view)[0]!.focus();
			await press(" ");
			await ready(view);
			await tabBack();
			expect(await press("ArrowRight")).toBe("Archive");
			await userEvent.keyboard("{Enter>20/}");
			await expect.poll(() => document.activeElement).toBe(list());
			expect(status(view)).toBe("1 archived.");
			expect(boxes(view)).toHaveLength(2);
		},
	);

	it(
		"toolbar/disabled-tools: Undo and Redo step through the changes, and stay focusable",
		interactive,
		async () => {
			const view = await mount(ToolbarPlayground);
			await ready(view);
			const line = view.container.querySelector<HTMLElement>(".toolbar-playground-text")!;
			const look = () => `${line.dataset["marks"]}, ${line.dataset["alignment"]}`;
			await press("Tab");
			expect(at()).toBe("Undo");
			expect(isOff()).toBe(true);
			expect(await pressEach("ArrowRight", 3)).toEqual(["Redo", "Bold", "Italic"]);
			await press("Enter");
			await expect.poll(look).toBe("bold italic, left");
			await pressEach("ArrowRight", 3);
			expect(at()).toBe("Right");
			await press("Enter");
			await expect.poll(look).toBe("bold italic, right");

			await press("Home");
			await expect.poll(isOff).toBe(false);
			await press("Enter");
			await expect.poll(look).toBe("bold italic, left");
			await press("Enter");
			await expect.poll(look).toBe("bold, left");
			await expect.poll(isOff).toBe(true);
			expect(at()).toBe("Undo");
			await press("Enter");
			expect(look()).toBe("bold, left");

			expect(await press("ArrowRight")).toBe("Redo");
			await press("Enter");
			await expect.poll(look).toBe("bold italic, left");
			await press("Enter");
			await expect.poll(look).toBe("bold italic, right");
			await expect.poll(isOff).toBe(true);
		},
	);

	it("toolbar/disabled-tools: Paste says why it's disabled", interactive, async () => {
		const view = await mount(ToolbarDisabled);
		await ready(view);
		await press("Tab");
		expect(await press("End")).toBe("Paste");
		const reason = () => view.container.querySelector("#toolbar-paste-tooltip")!;
		await expect.poll(() => reason().checkVisibility()).toBe(true);
		expect(reason().textContent.trim()).toBe("Cut or copy something first");
		await press("Home");
		await press("Enter");
		await press("End");
		await expect.poll(isOff).toBe(false);
		await expect.poll(() => reason().textContent.trim()).toBe("Pastes what you copied last");
	});

	it(
		"toolbar/icon-tools: the column's icons have names, and a tooltip shows the focused one's",
		interactive,
		async () => {
			const view = await mount(ToolbarVertical);
			await ready(view);
			await press("Tab");
			expect(at()).toBe("Zoom in");
			expect(await pressEach("ArrowDown", 3)).toEqual(["Zoom out", "Rotate left", "Rotate right"]);
			await expect
				.poll(() =>
					view.container.querySelector("#toolbar-rotate-right-tooltip")!.checkVisibility(),
				)
				.toBe(true);
		},
	);

	it("toolbar/mirrors-in-rtl: Arabic starts from the right", interactive, async () => {
		const view = await mount(ToolbarLanguages);
		const arabic = view.container.querySelector('[lang="ar"]')!;
		await expect.poll(() => arabic.getAttribute("role")).toBe("toolbar");
		const [undo, redo] = [...arabic.querySelectorAll("button")].map((tool) =>
			tool.getBoundingClientRect(),
		);
		expect(redo!.right).toBeLessThan(undo!.left);
	});
});
