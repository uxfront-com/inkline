import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { page } from "vitest/browser";

import { connectToolbar, disconnectToolbar } from "../../../src/components/toolbar/tools";
import {
	act,
	at,
	barOf,
	focusOn,
	hide,
	press,
	pressEach,
	ready,
	tabBack,
	useToolbarPage,
} from "../page";
import ToolbarBaseCase from "./ToolbarBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

useToolbarPage();

const named = (view: View, name: string) =>
	[...view.container.querySelectorAll<HTMLElement>("#base-tools :is(a, button)")].find(
		(element) => element.textContent.trim() === name,
	)!;
const warnings = (text: string) =>
	capturedConsole().filter(({ message }) => message.includes(text));

describeTargets("toolbar/toolbar-base", () => {
	it("renders the same on every target once its keys work", interactive, async () => {
		for (const scenario of ["default", "named", "vertical"]) {
			const view = await mountScenario(ToolbarBaseCase, scenario);
			await ready(view);
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	it("toolbar/named: takes its name from label, or from visible text", async () => {
		const view = await mountScenario(ToolbarBaseCase, "default");
		expect(barOf(view).getAttribute("aria-label")).toBe("Tools");
		expect(barOf(view).hasAttribute("aria-labelledby")).toBe(false);
		await view.unmount();

		const other = await mountScenario(ToolbarBaseCase, "named");
		expect(barOf(other).hasAttribute("aria-label")).toBe(false);
		expect(barOf(other).getAttribute("aria-labelledby")).toBe("base-name");
	});

	it(
		"toolbar/role: is a toolbar once its keys work, and says when it's a column",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			await expect.element(page.getByRole("toolbar", { name: "Tools" })).toBeVisible();
			expect(barOf(view).hasAttribute("aria-orientation")).toBe(false);
			await view.unmount();

			const column = await mountScenario(ToolbarBaseCase, "vertical");
			await ready(column);
			expect(barOf(column).getAttribute("aria-orientation")).toBe("vertical");
		},
	);

	it("toolbar/attributes: every attribute lands on the element", async () => {
		const view = await mountScenario(ToolbarBaseCase, "default");
		const root = barOf(view);
		expect(root.id).toBe("base-tools");
		expect(root.classList.contains("mine")).toBe(true);
		expect(root.getAttribute("lang")).toBe("en");
		expect(root.getAttribute("aria-controls")).toBe("base-editor");
	});

	it("toolbar/data-attributes: says which way it runs, and marks its separators", async () => {
		for (const [scenario, orientation] of [
			["default", "horizontal"],
			["vertical", "vertical"],
		] as const) {
			const view = await mountScenario(ToolbarBaseCase, scenario);
			expect(barOf(view).dataset["orientation"]).toBe(orientation);
			const separator = barOf(view).querySelector('[role="separator"]') as HTMLElement;
			expect(separator.dataset["slot"]).toBe("separator");
			await view.unmount();
		}
	});

	// The server's markup is held to `__expected__/ssr.*.html`, on every target.
	it("toolbar/deterministic-dom: the same props render the same markup", async () => {
		const markup: Array<string> = [];
		for (let time = 0; time < 2; time += 1) {
			const view = await mountScenario(ToolbarBaseCase, "default");
			if (view.target !== "astro") {
				await ready(view);
			}
			markup.push(barOf(view).outerHTML);
			await view.unmount();
		}
		expect(markup[0]).toBe(markup[1]);
	});

	it(
		"toolbar/plain-tools: any button or link is a tool as it is, and gets its own tabindex back",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			const root = await ready(view);
			focusOn(view, "before");
			// A link with no `href`, and a button that left the tab order, are no tools.
			expect(await press("Tab")).toBe("Cut");
			expect(await pressEach("ArrowRight", 4)).toEqual(["Help", "Print", "Copy", "Cut"]);
			expect(named(view, "Not a link").hasAttribute("tabindex")).toBe(false);

			const tools = ["Cut", "Help", "Print", "Clear", "Copy"].map((name) => named(view, name));
			const own = () => tools.map((tool) => tool.getAttribute("tabindex"));
			disconnectToolbar(root);
			expect(own()).toEqual([null, null, "0", "-1", null]);
			expect(await press("ArrowRight")).toBe("Cut");
			// Connected twice, it still moves one tool at a time.
			connectToolbar(root);
			connectToolbar(root);
			expect(await press("ArrowRight")).toBe("Help");

			// Taken away with focus in it, it leaves the element's tools as it found them.
			act(view, "there");
			await expect.poll(() => root.isConnected).toBe(false);
			expect(own()).toEqual([null, null, "0", "-1", null]);
		},
	);

	it(
		"toolbar/no-trap: an Input and a Slider keep their keys and their own tab stop",
		interactive,
		async () => {
			allowConsole(/doesn't support/, "the case holds two controls that belong beside the bar");
			const view = await mount(ToolbarBaseCase, { props: { scenario: "unsupported" } });
			await ready(view);
			const field = view.container.querySelector<HTMLInputElement>("#base-zoom")!;
			const slider = view.container.querySelector<HTMLInputElement>('input[type="range"]')!;
			focusOn(view, "before");
			expect(await press("Tab")).toBe("Cut");
			// The arrows pass both by.
			expect(await pressEach("ArrowRight", 2)).toEqual(["Help", "Print"]);
			await press("Home");

			await press("Tab");
			expect(document.activeElement).toBe(field);
			field.setSelectionRange(3, 3);
			await press("ArrowLeft");
			expect(field.selectionStart).toBe(2);
			await press("Home");
			expect(field.selectionStart).toBe(0);
			expect(document.activeElement).toBe(field);

			await press("Tab");
			expect(document.activeElement).toBe(slider);
			await press("ArrowRight");
			await expect.poll(() => slider.value).toBe("51");
			expect(document.activeElement).toBe(slider);
			expect(await press("Tab")).toBe("After");
		},
	);

	it(
		"toolbar/return-focus: a bar that's hidden as a whole comes back with its last tool",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			await press("Tab");
			await press("ArrowRight");
			expect(at()).toBe("Help");
			await tabBack();
			const drawn = () => barOf(view).checkVisibility();
			hide(view, "panel");
			await expect.poll(drawn).toBe(false);
			// A tool that isn't the last one used goes meanwhile.
			act(view, "print");
			await expect.poll(() => named(view, "Print")).toBeUndefined();
			hide(view, "panel", false);
			await expect.poll(drawn).toBe(true);
			expect(await press("Tab")).toBe("Help");
			expect(await press("ArrowRight")).toBe("Copy");
			expect(await press("Tab")).toBe("After");

			// Hidden by a style alone, with focus in it.
			await tabBack();
			expect(at()).toBe("Copy");
			barOf(view).style.display = "none";
			await expect.poll(drawn).toBe(false);
			await expect.poll(at).toBe("nothing");
			barOf(view).style.display = "";
			focusOn(view, "before");
			expect(await press("Tab")).toBe("Copy");
			expect(await press("Tab")).toBe("After");
		},
	);

	it(
		"toolbar/one-tab-stop: the stop moves on when only a style hides its tool, with focus elsewhere",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			expect(named(view, "Cut").tabIndex).toBe(0);
			named(view, "Cut").style.display = "none";
			await expect.poll(() => named(view, "Help").tabIndex).toBe(0);
			expect(await press("Tab")).toBe("Help");
		},
	);

	it(
		"toolbar/keeps-focus: leaves focus where the page moved it as the tool went",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("Copy");
			named(view, "Copy").remove();
			focusOn(view, "after");
			await expect.poll(() => named(view, "Print").tabIndex).toBe(0);
			expect(at()).toBe("After");
		},
	);

	it(
		"toolbar/before-script: a tool that has focus before the script runs keeps it, and the stop",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			const root = await ready(view);
			disconnectToolbar(root);
			named(view, "Help").focus();
			connectToolbar(root);
			expect(at()).toBe("Help");
			expect(named(view, "Help").tabIndex).toBe(0);
			expect(named(view, "Cut").tabIndex).toBe(-1);
			expect(await press("Tab")).toBe("After");
			expect(await tabBack()).toBe("Help");
		},
	);

	it(
		"toolbar/plain-tools: a tool that leaves the tab order right before a key is passed by",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			await press("Tab");
			named(view, "Copy").setAttribute("tabindex", "-1");
			// In the same task, so the toolbar hears the key first and the change after.
			const key = new KeyboardEvent("keydown", { key: "End", code: "End", bubbles: true });
			named(view, "Cut").dispatchEvent(key);
			expect(at()).toBe("Print");
		},
	);

	it(
		"toolbar/tools-keep-their-keys: a key that's part of composing text isn't the toolbar's",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			await press("Tab");
			const init = { key: "ArrowRight", code: "ArrowRight", bubbles: true, cancelable: true };
			const composing = new KeyboardEvent("keydown", { ...init, isComposing: true });
			named(view, "Cut").dispatchEvent(composing);
			expect(composing.defaultPrevented).toBe(false);
			expect(at()).toBe("Cut");
		},
	);

	it("toolbar/dev-warnings: warns when it has no name", interactive, async () => {
		allowConsole(/has no name/, "the case gives it none");
		await mount(ToolbarBaseCase, { props: { scenario: "nameless" } });
		await expect.poll(() => warnings("[IToolbar] has no name")).toHaveLength(1);
	});

	it("toolbar/dev-warnings: warns about each control it doesn't support", interactive, async () => {
		allowConsole(/doesn't support/, "the case holds two controls that belong beside the bar");
		await mount(ToolbarBaseCase, { props: { scenario: "unsupported" } });
		await expect
			.poll(() => warnings("[IToolbar] holds a control it doesn't support"))
			.toHaveLength(2);
	});
});
