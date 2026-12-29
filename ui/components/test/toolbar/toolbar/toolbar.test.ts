import { currentTarget, describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { emulate } from "../../slider/pointer";
import {
	act,
	at,
	barOf,
	focusOn,
	hide,
	opened,
	press,
	pressEach,
	ready,
	tabBack,
	useToolbarPage,
} from "../page";
import ToolbarCase from "./ToolbarCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
/** Every tool the arrow keys stop on, in order. `Never` is plain disabled. */
const TOOLS = [
	"Undo",
	"Redo",
	"Paste",
	"Bold",
	"Italic",
	"Left",
	"Center",
	"Right",
	"More",
	"Font",
	"Rulers",
	"Link",
	"Help",
];
const UNTOUCHED = "bold center sans false";

useToolbarPage();

const read = (view: View, name: string) =>
	view.container.querySelector(`output[data-test="${name}"]`)!.textContent.trim();
const separators = (view: View) => [
	...view.container.querySelectorAll<HTMLElement>(".toolbar-separator"),
];

/** Mounts it, and waits for its keys. Focus is on the button before it. */
async function start(scenario: "default" | "rtl" | "vertical" = "default") {
	const view = await mountScenario(ToolbarCase, scenario);
	await ready(view);
	focusOn(view, "before");
	return view;
}

/** Goes in with `Tab`, then along the bar to this tool. */
async function goTo(name: string) {
	await press("Tab");
	await press("Home");
	await pressEach("ArrowRight", TOOLS.indexOf(name));
	expect(at()).toBe(name);
}

describeTargets("toolbar/toolbar", () => {
	it("renders the same on every target once its keys work", interactive, async () => {
		for (const scenario of ["default", "rtl", "vertical"]) {
			const view = await mountScenario(ToolbarCase, scenario);
			await ready(view);
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	for (const [scenario, next, back] of [
		["default", "ArrowRight", "ArrowLeft"],
		["rtl", "ArrowLeft", "ArrowRight"],
		["vertical", "ArrowDown", "ArrowUp"],
	] as const) {
		it(
			`toolbar/moving-changes-nothing, toolbar/arrow-keys, toolbar/rtl-keys and toolbar/home-end: crosses every tool and changes nothing, ${scenario}`,
			interactive,
			async () => {
				const view = await start(scenario);
				expect(await press("Tab")).toBe("Undo");
				expect(await pressEach(next, TOOLS.length)).toEqual([...TOOLS.slice(1), "Undo"]);
				expect(await pressEach(back, TOOLS.length)).toEqual([...TOOLS].reverse());
				expect(await press("End")).toBe("Help");
				expect(await press("Home")).toBe("Undo");

				expect(read(view, "values")).toBe(UNTOUCHED);
				expect(opened).toEqual([]);
				const on = view.container.querySelector<HTMLInputElement>('input[type="radio"]:checked');
				expect(on?.value).toBe("center");
			},
		);
	}

	it("toolbar/moving-changes-nothing: Space and Enter each pick a radio", interactive, async () => {
		const view = await start();
		await goTo("Left");
		await press(" ");
		await expect.poll(() => read(view, "values")).toBe("bold left sans false");
		await pressEach("ArrowRight", 2);
		await press("Enter");
		await expect.poll(() => read(view, "values")).toBe("bold right sans false");
	});

	for (const [scenario, along, next, back] of [
		["default", "ArrowRight", "ArrowDown", "ArrowUp"],
		["vertical", "ArrowDown", "ArrowRight", "ArrowLeft"],
	] as const) {
		it(
			`toolbar/moving-changes-nothing: the other two arrows move inside a radio group and pick nothing, ${scenario}`,
			interactive,
			async () => {
				const view = await start(scenario);
				await press("Tab");
				await pressEach(along, TOOLS.indexOf("Left"));
				expect(await pressEach(next, 3)).toEqual(["Center", "Right", "Left"]);
				expect(await press(back)).toBe("Right");
				expect(read(view, "values")).toBe(UNTOUCHED);
			},
		);
	}

	it("toolbar/one-tab-stop: Tab goes in once and out once, both ways", interactive, async () => {
		await start();
		expect(await pressEach("Tab", 2)).toEqual(["Undo", "After"]);
		expect(await tabBack()).toBe("Undo");
		expect(await tabBack()).toBe("Before");
		// From a radio that's off, where the browser would stop on the one that's on.
		await goTo("Left");
		expect(await press("Tab")).toBe("After");
		await tabBack();
		await press("ArrowLeft");
		expect(at()).toBe("Left");
		expect(await tabBack()).toBe("Before");
		// From the one that's on.
		await goTo("Center");
		expect(await press("Tab")).toBe("After");
		await tabBack();
		expect(await tabBack()).toBe("Before");
	});

	it(
		"toolbar/return-focus: comes back to the last tool used, or to the radio that's on",
		interactive,
		async () => {
			const view = await start();
			await goTo("Italic");
			await press("Tab");
			expect(await tabBack()).toBe("Italic");
			await press("ArrowRight");
			expect(at()).toBe("Left");
			await press("Tab");
			expect(await tabBack()).toBe("Center");
			// A click counts, even in a browser that doesn't focus the button.
			[...barOf(view).querySelectorAll("button")]
				.find((button) => button.textContent.trim() === "Redo")!
				.click();
			focusOn(view, "before");
			expect(await press("Tab")).toBe("Redo");
		},
	);

	it(
		"toolbar/tools-keep-their-keys: a Button, a link, a Checkbox and both Toggle Groups",
		interactive,
		async () => {
			const view = await start();
			let followed = 0;
			view.container.querySelector('a[href="#help"]')!.addEventListener("click", (event) => {
				event.preventDefault();
				followed += 1;
			});
			await goTo("Undo");
			await press("Enter");
			await expect.poll(() => read(view, "ran")).toContain("1 undone");
			await goToAlong("Italic");
			await press(" ");
			await expect.poll(() => read(view, "values")).toBe("bold+italic center sans false");
			await goToAlong("Rulers");
			await press(" ");
			await expect.poll(() => read(view, "values")).toBe("bold+italic center sans true");
			await press("End");
			await press("Enter");
			expect(followed).toBe(1);
			expect(await press("Tab")).toBe("After");

			// A key with a modifier is the browser's or the page's.
			await tabBack();
			for (const modifier of ["Control", "Shift>}{Control"]) {
				await userEvent.keyboard(`{${modifier}>}{ArrowLeft}{/Control}{/Shift}`);
				expect(at()).toBe("Help");
			}
		},
	);

	it(
		"toolbar/tools-keep-their-keys: a Dropdown Menu, a Select and a Popover have every key while they're open",
		interactive,
		async () => {
			const view = await start();
			await goTo("More");
			await press("ArrowDown");
			await expect.poll(at).toBe("Duplicate");
			expect(await press("End")).toBe("Archive");
			expect(await press("ArrowRight")).toBe("Archive");
			await press("Enter");
			await expect.poll(() => read(view, "ran")).toContain("Archive");
			await expect.poll(at).toBe("More");

			expect(await press("ArrowRight")).toBe("Font");
			const field = document.activeElement!;
			await press("ArrowDown");
			await expect.poll(() => field.getAttribute("aria-expanded")).toBe("true");
			// The list's own End, and focus stays on the field.
			expect(await press("End")).toBe("Font");
			await press("Enter");
			await expect.poll(() => read(view, "values")).toBe("bold center serif false");
			await expect.poll(() => field.getAttribute("aria-expanded")).toBe("false");

			expect(await pressEach("ArrowRight", 2)).toEqual(["Rulers", "Link"]);
			await press("Enter");
			const address = view.container.querySelector<HTMLInputElement>('[aria-label="Address"]')!;
			await expect.poll(() => address.checkVisibility()).toBe(true);
			address.focus();
			await userEvent.keyboard("ab{Home}c{ArrowRight}d");
			expect(address.value).toBe("cadb");
			await press("Escape");
			await expect.poll(at).toBe("Link");
			expect(await press("Tab")).toBe("After");
			expect(opened).toEqual(["menu", "listbox", "dialog"]);
		},
	);

	it(
		"toolbar/keeps-focus: hands focus on as tools go, are hidden or turn off, and keeps one tab stop",
		interactive,
		async () => {
			const view = await start();
			/** One `Tab` out from here, and one back in. */
			const oneStop = async () => {
				const here = at();
				expect(await press("Tab")).toBe("After");
				expect(await tabBack()).toBe(here);
			};
			await goTo("Redo");
			act(view, "redo");
			await expect.poll(at).toBe("Paste");
			await oneStop();
			act(view, "redo");
			await expect.poll(() => barOf(view).textContent).toContain("Redo");
			await oneStop();
			expect(await pressEach("ArrowLeft", 2)).toEqual(["Redo", "Undo"]);
			act(view, "off");
			await expect.poll(at).toBe("Redo");
			await oneStop();
			expect(await press("End")).toBe("Help");
			hide(view, "help");
			await expect.poll(at).toBe("Link");
			await oneStop();

			// The Select draws itself again, and stays out of the tab order.
			act(view, "fonts");
			await expect.poll(() => view.container.querySelectorAll('[role="option"]').length).toBe(3);
			await oneStop();
			await pressEach("ArrowLeft", 2);
			expect(at()).toBe("Font");
			await oneStop();

			// The tool people left goes while they're elsewhere, which takes no focus.
			await press("Home");
			expect(at()).toBe("Redo");
			focusOn(view, "before");
			act(view, "redo");
			await expect.poll(() => barOf(view).textContent).not.toContain("Redo");
			expect(at()).toBe("Before");
			expect(await press("Tab")).toBe("Paste");
		},
	);

	it(
		"toolbar/one-tab-stop: Tab still goes in when the radio that's on is disabled",
		interactive,
		async () => {
			const view = await start();
			await goTo("Left");
			focusOn(view, "before");
			const on = view.container.querySelector<HTMLInputElement>('input[type="radio"]:checked')!;
			on.disabled = true;
			await expect.poll(() => barOf(view).querySelectorAll('[tabindex="0"]').length).toBe(1);
			expect(await press("Tab")).toBe("Undo");
		},
	);

	it(
		"toolbar/keeps-focus: hands focus on when only a style hides the tool",
		interactive,
		async () => {
			const view = await start();
			await goTo("Help");
			view.container.querySelector<HTMLElement>('a[href="#help"]')!.style.display = "none";
			await expect.poll(at).toBe("Link");
			expect(await press("ArrowRight")).toBe("Undo");
		},
	);

	it(
		"toolbar/held-keys: a held Enter doesn't press the tool that focus moves to",
		interactive,
		async () => {
			const view = await start();
			await goTo("Undo");
			// Undo turns itself off after a few repeats. How many is up to the framework.
			await userEvent.keyboard("{Enter>80/}");
			await expect.poll(at).toBe("Redo");
			expect(read(view, "ran")).toContain("0 redone");
			// Pressed again, it works.
			await press("Enter");
			await expect.poll(() => read(view, "ran")).toContain("1 redone");
		},
	);

	it(
		"toolbar/held-keys: a held Space doesn't press the tool that focus moves to as it's let go",
		interactive,
		async () => {
			const view = await start();
			await goTo("Undo");
			await userEvent.keyboard("{ >}");
			act(view, "off");
			await expect.poll(at).toBe("Redo");
			await userEvent.keyboard("{/ }");
			expect(read(view, "ran")).toContain("0 undone, 0 redone");
			await press(" ");
			await expect.poll(() => read(view, "ran")).toContain("1 redone");
		},
	);

	it("toolbar/before-script: every tool has a tab stop, and the bar is a named group", async () => {
		const view = await mountScenario(ToolbarCase, "default");
		if (currentTarget() !== "astro") {
			await ready(view);
			return;
		}
		const root = barOf(view);
		expect(root.getAttribute("role")).toBe("group");
		expect(root.getAttribute("aria-label")).toBe("Text formatting");
		focusOn(view, "before");
		// The radios are the browser's one stop, and the Select is a native one with no script.
		expect(await pressEach("Tab", 12)).toEqual([
			"Undo",
			"Redo",
			"Paste",
			"Bold",
			"Italic",
			"Center",
			"More",
			"Font",
			"Rulers",
			"Link",
			"Help",
			"After",
		]);
	});

	it("toolbar/separator-role: a separator crosses the way the tools run", interactive, async () => {
		for (const [scenario, direction] of [
			["default", "vertical"],
			["vertical", null],
		] as const) {
			const view = await start(scenario);
			expect(barOf(view).getAttribute("aria-orientation")).toBe(
				scenario === "vertical" ? "vertical" : null,
			);
			for (const separator of separators(view)) {
				expect(separator.getAttribute("role")).toBe("separator");
				expect(separator.getAttribute("aria-orientation")).toBe(direction);
				expect(separator.hasAttribute("tabindex")).toBe(false);
				const { width, height } = separator.getBoundingClientRect();
				expect(direction ? width : height).toBeCloseTo(1, 0);
				expect(direction ? height : width).toBeGreaterThan(20);
			}
			await view.unmount();
		}
	});

	it("toolbar/forced-colors: the separators stay in sight", async () => {
		const view = await mountScenario(ToolbarCase, "default");
		await emulate({ name: "forced-colors", value: "active" });
		try {
			for (const separator of separators(view)) {
				const { borderInlineStartWidth, borderInlineStartStyle } = getComputedStyle(separator);
				expect([borderInlineStartWidth, borderInlineStartStyle]).toEqual(["1px", "solid"]);
			}
		} finally {
			await emulate();
		}
	});

	it("toolbar/target-size and toolbar/named: has no axe violations", async () => {
		const view = await mountScenario(ToolbarCase, "default");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});
});

/** Goes along the bar to this tool, from inside it. */
async function goToAlong(name: string) {
	await press("Home");
	await pressEach("ArrowRight", TOOLS.indexOf(name));
	expect(at()).toBe(name);
}
