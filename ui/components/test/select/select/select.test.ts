import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import SelectCase from "./SelectCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe hides the `<select>` and the panel. Spec files share
// a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

const SCREEN = { width: 1280, height: 800 };
beforeAll(() => page.viewport(SCREEN.width, SCREEN.height));
const realMatchMedia = window.matchMedia;
afterEach(async () => {
	window.matchMedia = realMatchMedia;
	await page.viewport(SCREEN.width, SCREEN.height);
});

/** Makes the primary pointer coarse, like a phone's, for what mounts next. */
function coarsePointer() {
	window.matchMedia = (query: string) => {
		if (query !== "(pointer: coarse)") {
			return realMatchMedia.call(window, query);
		}
		const list = new EventTarget() as MediaQueryList;
		return Object.assign(list, { matches: true, media: query, onchange: null });
	};
}

type Page = Pick<View, "container">;
const buttonOf = (view: Page, index = 0) =>
	view.container.querySelectorAll<HTMLButtonElement>('button[role="combobox"]')[index]!;
const rootOf = (view: Page, index = 0) => buttonOf(view, index).parentElement!;
const selectOf = (view: Page, index = 0) =>
	rootOf(view, index).querySelector<HTMLSelectElement>(":scope > select")!;
const panelOf = (view: Page, index = 0) =>
	rootOf(view, index).querySelector<HTMLElement>(':scope > [role="listbox"]')!;
const optionsOf = (view: Page, index = 0) =>
	Array.from(panelOf(view, index).querySelectorAll<HTMLElement>('[role="option"]'));
const option = (view: Page, label: string, index = 0) =>
	optionsOf(view, index).find((element) => element.textContent?.trim() === label)!;
const removeButtons = (view: Page) =>
	Array.from(rootOf(view).querySelectorAll<HTMLButtonElement>('[data-slot="remove"]'));
const byId = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`:is(button, form, dialog)[id="${id}"]`)!;
const isOpen = (view: Page, index = 0) => panelOf(view, index).matches(":popover-open");
/** The label of the highlighted option, through the button's `aria-activedescendant`. */
const highlighted = (view: Page) => {
	const id = buttonOf(view).getAttribute("aria-activedescendant");
	return id ? document.getElementById(id)?.textContent?.trim() : undefined;
};
const values = (view: Page) =>
	Array.from(selectOf(view).selectedOptions, (selected) => selected.value).filter(Boolean);

/** Waits until the component has mounted and handed the control to the button. */
const mounted = (view: Page, index = 0) =>
	expect.poll(() => buttonOf(view, index).getAttribute("data-slot")).toBe("control");

async function mount(scenario: string, index = 0) {
	const view = await mountScenario(SelectCase, scenario);
	await mounted(view, index);
	return view;
}

/**
 * Presses a button at its end, by the arrow, where a multiple Select's tags don't cover it. A press
 * on a tag is the tag's own.
 */
async function press(button: HTMLElement) {
	const { width, height } = button.getBoundingClientRect();
	await userEvent.click(button, { position: { x: width - 12, y: height / 2 } });
}

async function open(view: Page) {
	await press(buttonOf(view));
	await expect.poll(() => isOpen(view)).toBe(true);
}

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/** The live region's text, from the announcer the Tag Group shares. */
const announced = () =>
	document.querySelector("[data-inkline-announcer]")?.textContent?.trim() ?? "";

describeTargets("select/select", () => {
	it("select/no-hydration-mismatch: the server's single Select is a native select, and mounting moves only attributes", async () => {
		const view = await mountScenario(SelectCase, "default");
		const root = rootOf(view);
		const select = selectOf(view);
		const tags = () => [...root.querySelectorAll("*")].map((child) => child.localName);
		const before = tags();
		const box = root.getBoundingClientRect();
		await frames();
		// Before a script runs, and on Astro, the `<select>` is the control.
		if (select.getAttribute("data-slot") === "control") {
			expect(select.id).toBe("country");
			expect(select.getAttribute("aria-label")).toBe("Country");
			expect(buttonOf(view).getAttribute("aria-hidden")).toBe("true");
			return;
		}
		expect(buttonOf(view).id).toBe("country");
		expect(select.hasAttribute("id")).toBe(false);
		expect(tags()).toEqual(before);
		const after = root.getBoundingClientRect();
		expect(after.width).toBe(box.width);
		expect(after.height).toBe(box.height);
	});

	it(
		"select/no-hydration-mismatch: the field keeps its size as the button takes over",
		interactive,
		async () => {
			const view = await mountScenario(SelectCase, "picked");
			const select = selectOf(view);
			const nativeBox = rootOf(view).getBoundingClientRect();
			expect(select.value).toBe("es");
			await mounted(view);
			const box = rootOf(view).getBoundingClientRect();
			expect(box.height).toBe(nativeBox.height);
			expect(buttonOf(view).textContent).toContain("Spain");
		},
	);

	it(
		"renders each scenario the same on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of [
				"default",
				"options",
				"picked",
				"grouped",
				"multiple",
				"form",
				"field",
				"field-disabled",
				// Not "disabled": its dimmed tags fall below 4.5:1, which WCAG 1.4.3 allows for a control
				// people can't use, and axe flags. `select/disabled` checks it.
				"readonly",
				"sizes",
				"icons",
				"named",
				"attributes",
			]) {
				const view = await mount(scenario);
				await view.expectParity(scenario);
				expect(isOpen(view)).toBe(false);
				await view.unmount();
			}
		},
	);

	it(
		"select/role-and-name: it's a combobox named by its label, and the panel takes the same name",
		interactive,
		async () => {
			const view = await mount("default");
			const button = buttonOf(view);
			expect(button.getAttribute("role")).toBe("combobox");
			expect(button.getAttribute("aria-label")).toBe("Country");
			await open(view);
			expect(panelOf(view).getAttribute("aria-label")).toBe("Country");
		},
	);

	it(
		"select/combobox-pattern: the button points to its listbox and follows it open and closed",
		interactive,
		async () => {
			const view = await mount("default");
			const button = buttonOf(view);
			const panel = panelOf(view);
			expect(button.localName).toBe("button");
			expect(button.type).toBe("button");
			expect(button.getAttribute("aria-haspopup")).toBe("listbox");
			expect(button.getAttribute("aria-controls")).toBe(panel.id);
			expect(panel.id).toBe("country-panel");
			expect(button.getAttribute("aria-expanded")).toBe("false");
			expect(button.hasAttribute("aria-activedescendant")).toBe(false);
			await open(view);
			await expect.poll(() => button.getAttribute("aria-expanded")).toBe("true");
			await expect
				.poll(() => button.getAttribute("aria-activedescendant"))
				.toBe("country-option-0");
		},
	);

	it(
		"select/deterministic-dom: every id comes from the Select's, and opening it adds nothing",
		interactive,
		async () => {
			const view = await mount("grouped");
			const ids = optionsOf(view).map((element) => element.id);
			expect(ids).toEqual([
				"destination-option-0",
				"destination-option-1",
				"destination-option-2",
				"destination-option-3",
			]);
			const groups = panelOf(view).querySelectorAll('[role="group"]');
			expect([...groups].map((group) => group.getAttribute("aria-labelledby"))).toEqual([
				"destination-group-0",
				"destination-group-2",
			]);
			const tags = () => [...rootOf(view).querySelectorAll("*")].map((child) => child.localName);
			const before = tags();
			await open(view);
			await frames();
			expect(tags()).toEqual(before);
		},
	);

	it(
		"select/options-prop: groups and separators reach both renderings from one list",
		interactive,
		async () => {
			const view = await mount("grouped");
			const select = selectOf(view);
			expect([...select.querySelectorAll("optgroup")].map((group) => group.label)).toEqual([
				"Europe",
				"Oceania",
			]);
			const panel = panelOf(view);
			expect(panel.querySelectorAll('[data-slot="group-label"]')).toHaveLength(2);
			const separator = panel.querySelector('[data-slot="separator"]')!;
			expect(separator.getAttribute("role")).toBe("none");
			expect(option(view, "Australia").getAttribute("aria-disabled")).toBe("true");
			const australia = [...select.options].find((entry) => entry.value === "au")!;
			expect(australia.disabled).toBe(true);
		},
	);

	it("select/value: it binds a string, and the page can set it", interactive, async () => {
		const view = await mount("driven");
		await userEvent.click(byId(view, "set-pt"));
		await expect.poll(() => buttonOf(view).textContent).toContain("Portugal");
		expect(selectOf(view).value).toBe("pt");
		expect(view.emitted("valueChange")?.at(-1)).toEqual([JSON.stringify("pt")]);
		await userEvent.click(byId(view, "set-none"));
		await expect.poll(() => buttonOf(view).textContent).toContain("Pick a country");
	});

	it(
		"select/value: it binds an array with multiple, in the options' order",
		interactive,
		async () => {
			const view = await mount("multiple");
			await open(view);
			await userEvent.click(option(view, "France"));
			await userEvent.click(option(view, "Portugal"));
			await userEvent.click(option(view, "Spain"));
			await expect
				.poll(() => view.emitted("valueChange")?.at(-1))
				.toEqual([JSON.stringify(["de", "es", "pt"])]);
		},
	);

	it(
		"select/change-event: a pick fires a bubbling input and change from the select, once",
		interactive,
		async () => {
			const view = await mount("default");
			const heard: Array<string> = [];
			view.container.addEventListener("change", (event) =>
				heard.push(`change:${(event.target as HTMLSelectElement).value}`),
			);
			view.container.addEventListener("input", (event) =>
				heard.push(`input:${(event.target as HTMLSelectElement).value}`),
			);
			await open(view);
			await userEvent.click(option(view, "Spain"));
			expect(heard).toEqual(["input:es", "change:es"]);
			await open(view);
			await userEvent.click(option(view, "Spain"));
			expect(heard).toHaveLength(2);
		},
	);

	it(
		"select/focus-stays: focus stays on the button while the highlight moves",
		interactive,
		async () => {
			const view = await mount("default");
			await open(view);
			expect(document.activeElement).toBe(buttonOf(view));
			await userEvent.keyboard("{ArrowDown}");
			expect(document.activeElement).toBe(buttonOf(view));
			expect(highlighted(view)).toBe("Germany");
			expect(option(view, "Germany").getAttribute("data-active")).toBe("true");
		},
	);

	it(
		"select/keyboard: on a closed Select, ArrowDown, Alt+ArrowDown, Enter and Space open it without changing the value",
		interactive,
		async () => {
			const view = await mount("picked");
			for (const key of ["{ArrowDown}", "{Alt>}{ArrowDown}{/Alt}", "{Enter}", " "]) {
				buttonOf(view).focus();
				await userEvent.keyboard(key);
				await expect.poll(() => isOpen(view)).toBe(true);
				await expect.poll(() => highlighted(view)).toBe("Spain");
				expect(selectOf(view).value).toBe("es");
				await userEvent.keyboard("{Escape}");
				await expect.poll(() => isOpen(view)).toBe(false);
			}
		},
	);

	it(
		"select/keyboard: ArrowUp and Home open it at the first option, End at the last",
		interactive,
		async () => {
			const view = await mount("picked");
			for (const [key, label] of [
				["{ArrowUp}", "France"],
				["{Home}", "France"],
				["{End}", "Portugal"],
			] as const) {
				buttonOf(view).focus();
				await userEvent.keyboard(key);
				await expect.poll(() => isOpen(view)).toBe(true);
				await expect.poll(() => highlighted(view)).toBe(label);
				await userEvent.keyboard("{Escape}");
				await expect.poll(() => isOpen(view)).toBe(false);
			}
		},
	);

	it(
		"select/keyboard: arrows skip disabled options and stop at the ends, Home and End go to them",
		interactive,
		async () => {
			const view = await mount("grouped");
			buttonOf(view).focus();
			await userEvent.keyboard("{Home}");
			await expect.poll(() => isOpen(view)).toBe(true);
			await userEvent.keyboard("{ArrowUp}");
			expect(highlighted(view)).toBe("France");
			await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
			expect(highlighted(view)).toBe("New Zealand");
			await userEvent.keyboard("{Home}");
			expect(highlighted(view)).toBe("France");
			await userEvent.keyboard("{End}");
			expect(highlighted(view)).toBe("New Zealand");
		},
	);

	it(
		"select/keyboard: PageDown and PageUp move ten options and stop at the ends",
		interactive,
		async () => {
			const view = await mount("long");
			buttonOf(view).focus();
			await userEvent.keyboard("{Home}");
			await expect.poll(() => isOpen(view)).toBe(true);
			await userEvent.keyboard("{PageDown}");
			expect(highlighted(view)).toBe("Ireland");
			await userEvent.keyboard("{PageDown}{PageDown}");
			expect(highlighted(view)).toBe("United Kingdom");
			await userEvent.keyboard("{PageUp}");
			expect(highlighted(view)).toBe("New Caledonia");
		},
	);

	it(
		"select/keyboard: Enter and Space pick the highlighted option and close",
		interactive,
		async () => {
			const view = await mount("default");
			for (const [key, value] of [
				["{Enter}", "de"],
				[" ", "es"],
			] as const) {
				await open(view);
				await userEvent.keyboard("{ArrowDown}");
				await userEvent.keyboard(key);
				await expect.poll(() => isOpen(view)).toBe(false);
				expect(selectOf(view).value).toBe(value);
				expect(document.activeElement).toBe(buttonOf(view));
			}
		},
	);

	it(
		"select/keyboard: Alt+ArrowUp picks and closes, and keeps what's toggled with multiple",
		interactive,
		async () => {
			const single = await mount("default");
			await open(single);
			await userEvent.keyboard("{ArrowDown}{Alt>}{ArrowUp}{/Alt}");
			await expect.poll(() => isOpen(single)).toBe(false);
			expect(selectOf(single).value).toBe("de");
			await single.unmount();

			const several = await mount("multiple");
			await open(several);
			await userEvent.keyboard("{End}{Enter}");
			expect(isOpen(several)).toBe(true);
			await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
			await expect.poll(() => isOpen(several)).toBe(false);
			expect(values(several)).toEqual(["fr", "de", "pt"]);
		},
	);

	it(
		"select/keyboard: Enter and Space toggle with multiple and keep the panel open",
		interactive,
		async () => {
			const view = await mount("multiple");
			await open(view);
			expect(panelOf(view).getAttribute("aria-multiselectable")).toBe("true");
			await userEvent.keyboard("{Enter}");
			expect(values(view)).toEqual(["de"]);
			await userEvent.keyboard("{ArrowDown}{ArrowDown} ");
			expect(values(view)).toEqual(["de", "es"]);
			expect(isOpen(view)).toBe(true);
			expect(option(view, "Spain").getAttribute("aria-selected")).toBe("true");
		},
	);

	it(
		"select/keyboard: a letter opens it at the option that starts with it",
		interactive,
		async () => {
			const view = await mount("default");
			buttonOf(view).focus();
			await userEvent.keyboard("p");
			await expect.poll(() => isOpen(view)).toBe(true);
			await expect.poll(() => highlighted(view)).toBe("Portugal");
		},
	);

	it(
		"select/typeahead: what people type in a row matches, spaces included, and a repeated letter cycles",
		interactive,
		async () => {
			const view = await mount("long");
			buttonOf(view).focus();
			await userEvent.keyboard("new z");
			await expect.poll(() => highlighted(view)).toBe("New Zealand");
			await new Promise((resolve) => setTimeout(resolve, 600));
			await userEvent.keyboard("s");
			expect(highlighted(view)).toBe("São Tomé and Príncipe");
			await userEvent.keyboard("s");
			expect(highlighted(view)).toBe("Spain");
			await userEvent.keyboard("s");
			expect(highlighted(view)).toBe("Sweden");
		},
	);

	it(
		"select/typeahead: a space typed in a row decides between two labels that share a word",
		interactive,
		async () => {
			const view = await mount("long");
			buttonOf(view).focus();
			await userEvent.keyboard("new ");
			await expect.poll(() => highlighted(view)).toBe("New Caledonia");
			expect(isOpen(view)).toBe(true);
			expect(selectOf(view).value).toBe("");
			await userEvent.keyboard("z");
			expect(highlighted(view)).toBe("New Zealand");
		},
	);

	it(
		"select/typeahead: with nothing picked, the first option's letter lands on the first option",
		interactive,
		async () => {
			const view = await mount("long");
			buttonOf(view).focus();
			await userEvent.keyboard("a");
			await expect.poll(() => highlighted(view)).toBe("Albania");
			expect(isOpen(view)).toBe(true);
		},
	);

	it("select/typeahead: a disabled option is skipped", interactive, async () => {
		const view = await mount("grouped");
		buttonOf(view).focus();
		await userEvent.keyboard("a");
		await frames();
		expect(highlighted(view)).not.toBe("Australia");
	});

	it(
		"select/escape: Escape closes without changing the value, and goes no further",
		interactive,
		async () => {
			const view = await mount("picked");
			let reached = false;
			const listener = (event: KeyboardEvent) => {
				if (event.key === "Escape") {
					reached = true;
				}
			};
			window.addEventListener("keydown", listener);
			await open(view);
			await userEvent.keyboard("{ArrowDown}{Escape}");
			window.removeEventListener("keydown", listener);
			await expect.poll(() => isOpen(view)).toBe(false);
			expect(selectOf(view).value).toBe("es");
			expect(reached).toBe(false);
			expect(document.activeElement).toBe(buttonOf(view));
		},
	);

	it("select/tab-commits: Tab picks the highlighted option and moves on", interactive, async () => {
		const view = await mount("default");
		await open(view);
		await userEvent.keyboard("{ArrowDown}{Tab}");
		await expect.poll(() => isOpen(view)).toBe(false);
		expect(selectOf(view).value).toBe("de");
		expect(document.activeElement?.id).toBe("after");
	});

	it(
		"select/tab-commits: with multiple, Tab closes and keeps what's toggled",
		interactive,
		async () => {
			const view = await mount("multiple");
			await open(view);
			await userEvent.keyboard("{End}{Tab}");
			await expect.poll(() => isOpen(view)).toBe(false);
			expect(values(view)).toEqual(["fr", "de"]);
		},
	);

	it(
		"select/light-dismiss: a press outside closes it, and a press on the open field doesn't reopen it",
		interactive,
		async () => {
			const view = await mount("picked");
			await open(view);
			await userEvent.click(byId(view, "before"));
			await expect.poll(() => isOpen(view)).toBe(false);
			expect(selectOf(view).value).toBe("es");

			await open(view);
			await press(buttonOf(view));
			await frames();
			expect(isOpen(view)).toBe(false);
		},
	);

	it(
		"select/light-dismiss: focus that leaves the field by script closes the panel too",
		interactive,
		async () => {
			const view = await mount("picked");
			await open(view);
			byId(view, "before").focus();
			await expect.poll(() => isOpen(view)).toBe(false);
			expect(selectOf(view).value).toBe("es");
		},
	);

	it(
		"select/in-a-dialog: the first Escape closes only the panel, and the second the Dialog",
		interactive,
		async () => {
			const view = await mount("dialog");
			await open(view);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => isOpen(view)).toBe(false);
			expect(view.container.querySelector("dialog")!.open).toBe(true);
			expect(view.emitted("dialogClose") ?? []).toEqual([]);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => view.emitted("dialogClose")?.length).toBe(1);
		},
	);

	it(
		"select/in-a-dialog: the panel opens in the top layer, above the Dialog",
		interactive,
		async () => {
			const view = await mount("dialog");
			await open(view);
			const panel = panelOf(view);
			const box = panel.getBoundingClientRect();
			const top = document.elementFromPoint(box.left + box.width / 2, box.top + 12);
			expect(panel.contains(top)).toBe(true);
		},
	);

	it("select/has-a-name: in a Field, the label names it and its panel", interactive, async () => {
		const view = await mount("field");
		const button = buttonOf(view);
		const label = view.container.querySelector<HTMLLabelElement>("label")!;
		expect(label.htmlFor).toBe(button.id);
		expect([...button.labels].map((entry) => entry.textContent?.trim())).toContain(
			label.textContent?.trim(),
		);
		await open(view);
		expect(panelOf(view).getAttribute("aria-label")).toBe(button.labels[0]!.textContent?.trim());
	});

	it(
		"select/in-a-field: the Field's hint and error describe it, and its invalid and required state reach it",
		interactive,
		async () => {
			const view = await mount("field");
			const button = buttonOf(view);
			const describedby = button.getAttribute("aria-describedby")!.split(" ");
			expect(describedby.length).toBeGreaterThan(0);
			for (const id of describedby) {
				expect(document.getElementById(id)).not.toBeNull();
			}
			expect(button.getAttribute("aria-invalid")).toBe("true");
			expect(button.getAttribute("aria-required")).toBe("true");
			expect(selectOf(view).required).toBe(true);
		},
	);

	it("select/in-a-field: a disabled Field disables both controls", interactive, async () => {
		const view = await mount("field-disabled");
		expect(buttonOf(view).disabled).toBe(true);
		expect(selectOf(view).disabled).toBe(true);
	});

	it(
		"select/label-press-focuses: a press on the label focuses it without opening the panel",
		interactive,
		async () => {
			const view = await mount("field");
			await userEvent.click(view.container.querySelector("label")!);
			await expect.poll(() => document.activeElement).toBe(buttonOf(view));
			await frames();
			expect(isOpen(view)).toBe(false);
		},
	);

	it(
		"select/form-submit: it submits under its name, single and multiple",
		interactive,
		async () => {
			const view = await mount("form");
			const form = byId(view, "order") as HTMLFormElement;
			expect(new FormData(form).getAll("countries")).toEqual(["es"]);
			expect(new FormData(form).getAll("country")).toEqual([]);
			await open(view);
			await userEvent.click(option(view, "Portugal"));
			await press(buttonOf(view, 1));
			await expect.poll(() => isOpen(view, 1)).toBe(true);
			await userEvent.click(option(view, "France", 1));
			const data = new FormData(form);
			expect(data.getAll("country")).toEqual(["pt"]);
			expect(data.getAll("countries")).toEqual(["fr", "es"]);
		},
	);

	it(
		"select/form-reset: a reset returns each Select to its first value, single and multiple",
		interactive,
		async () => {
			const view = await mount("form");
			await open(view);
			await userEvent.click(option(view, "Portugal"));
			await press(buttonOf(view, 1));
			await expect.poll(() => isOpen(view, 1)).toBe(true);
			await userEvent.click(option(view, "France", 1));
			await userEvent.keyboard("{Escape}");
			await userEvent.click(byId(view, "reset"));
			const form = byId(view, "order") as HTMLFormElement;
			await expect.poll(() => new FormData(form).getAll("countries")).toEqual(["es"]);
			expect(new FormData(form).getAll("country")).toEqual([]);
			await expect.poll(() => buttonOf(view).textContent).toContain("Pick a country");
			expect(rootOf(view, 1).querySelectorAll('[data-slot="tag"]')).toHaveLength(1);
		},
	);

	it(
		"select/form-reset: a bound Select goes back to its first value and updates its binding",
		interactive,
		async () => {
			const view = await mount("picked");
			await open(view);
			await userEvent.click(option(view, "France"));
			const form = document.createElement("form");
			view.container.querySelector("div")!.before(form);
			form.append(rootOf(view));
			form.reset();
			await expect.poll(() => selectOf(view).value).toBe("es");
			await expect.poll(() => view.emitted("valueChange")?.at(-1)).toEqual([JSON.stringify("es")]);
		},
	);

	it(
		"select/required: a required Select with nothing picked is missing a value, and focus reaches the button",
		interactive,
		async () => {
			const view = await mount("form");
			const select = selectOf(view);
			expect(select.validity.valueMissing).toBe(true);
			const form = byId(view, "order") as HTMLFormElement;
			expect(form.checkValidity()).toBe(false);
			await userEvent.click(byId(view, "send"));
			await expect.poll(() => document.activeElement).toBe(buttonOf(view));
			await open(view);
			await userEvent.click(option(view, "Spain"));
			expect(select.validity.valueMissing).toBe(false);
		},
	);

	it(
		"select/validation-focus: focus on the hidden select moves to the button at once",
		interactive,
		async () => {
			const view = await mount("default");
			selectOf(view).focus();
			expect(document.activeElement).toBe(buttonOf(view));
		},
	);

	it(
		"select/no-auto-pick: with no value it starts blank, submits nothing and fires nothing",
		interactive,
		async () => {
			const view = await mount("form");
			expect(selectOf(view).value).toBe("");
			expect(buttonOf(view).textContent).toContain("Pick a country");
			const blank = selectOf(view).options[0]!;
			expect(blank.disabled).toBe(true);
			expect(blank.hidden).toBe(true);
			expect(new FormData(byId(view, "order") as HTMLFormElement).has("country")).toBe(false);
			const single = await mount("default");
			expect(single.emitted("valueChange") ?? []).toEqual([]);
		},
	);

	it(
		"select/reads-its-value: the button reads the label, the labels, or a count past three",
		interactive,
		async () => {
			const view = await mount("multiple");
			const value = () => buttonOf(view).querySelector('[data-slot="value"]')!.textContent?.trim();
			expect(value()).toBe("France, Germany");
			await open(view);
			await userEvent.click(option(view, "Spain"));
			expect(value()).toBe("France, Germany, Spain");
			await userEvent.click(option(view, "Portugal"));
			expect(value()).toBe("4 selected");
		},
	);

	it(
		"select/remove-tag: a tag's remove button removes its value, by pointer and by keyboard",
		interactive,
		async () => {
			const view = await mount("multiple");
			const buttons = removeButtons(view);
			expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
				"Remove France",
				"Remove Germany",
			]);
			await userEvent.click(buttons[0]!);
			await expect.poll(() => values(view)).toEqual(["de"]);
			await expect
				.poll(() => document.activeElement?.getAttribute("aria-label"))
				.toBe("Remove Germany");
			buttonOf(view).focus();
			await userEvent.keyboard("{Tab}{Enter}");
			await expect.poll(() => values(view)).toEqual([]);
		},
	);

	it(
		"select/remove-tag: Backspace on the closed button removes the last value and keeps focus",
		interactive,
		async () => {
			const view = await mount("multiple");
			buttonOf(view).focus();
			await userEvent.keyboard("{Backspace}");
			await expect.poll(() => values(view)).toEqual(["fr"]);
			expect(document.activeElement).toBe(buttonOf(view));
		},
	);

	it(
		"select/focus-after-remove: focus moves to the next remove button, or the button when none follows",
		interactive,
		async () => {
			const view = await mount("multiple");
			await userEvent.click(removeButtons(view)[0]!);
			await expect
				.poll(() => document.activeElement?.getAttribute("aria-label"))
				.toBe("Remove Germany");
			await userEvent.click(removeButtons(view)[0]!);
			await expect.poll(() => document.activeElement).toBe(buttonOf(view));
		},
	);

	it("select/announce-removal: a removed value is announced politely", interactive, async () => {
		const view = await mount("multiple");
		await userEvent.click(removeButtons(view)[1]!);
		await expect.poll(announced).toContain("Germany removed");
	});

	it(
		"select/translatable: every string it adds or announces comes through a prop",
		interactive,
		async () => {
			const view = await mount("named");
			expect(removeButtons(view)[0]!.getAttribute("aria-label")).toBe("France entfernen");
			await open(view);
			await userEvent.click(option(view, "Spain"));
			await userEvent.click(option(view, "Portugal"));
			expect(buttonOf(view).textContent).toContain("4 ausgewählt");
			await userEvent.keyboard("{Escape}");
			await userEvent.click(removeButtons(view)[0]!);
			await expect.poll(announced).toContain("France entfernt");
		},
	);

	it(
		"select/disabled: both controls are disabled, the tags have no buttons and it leaves its form",
		interactive,
		async () => {
			const view = await mount("disabled");
			expect(buttonOf(view).disabled).toBe(true);
			expect(selectOf(view).disabled).toBe(true);
			for (const button of removeButtons(view)) {
				expect(button.disabled).toBe(true);
			}
			buttonOf(view).click();
			await frames();
			expect(isOpen(view)).toBe(false);
		},
	);

	it(
		"select/read-only: it opens nothing, has no remove buttons and keeps its value in the form",
		interactive,
		async () => {
			const view = await mount("readonly");
			expect(buttonOf(view).getAttribute("aria-readonly")).toBe("true");
			expect(removeButtons(view)).toHaveLength(0);
			expect(rootOf(view).hasAttribute("data-native")).toBe(false);
			await press(buttonOf(view));
			buttonOf(view).focus();
			await userEvent.keyboard("{ArrowDown}{Backspace}");
			await frames();
			expect(isOpen(view)).toBe(false);
			expect(values(view)).toEqual(["fr", "de"]);
			expect(selectOf(view).disabled).toBe(false);
		},
	);

	it(
		"select/data-attributes: the root mirrors its state, size and native mode, and the parts carry data-slot",
		interactive,
		async () => {
			const view = await mount("multiple");
			const root = rootOf(view);
			expect(root.getAttribute("data-size")).toBe("md");
			expect(root.getAttribute("data-state")).toBe("closed");
			expect(root.hasAttribute("data-native")).toBe(true);
			for (const part of ["control", "value", "tags", "arrow", "panel", "native"]) {
				expect(root.querySelector(`[data-slot="${part}"]`), part).not.toBeNull();
			}
			await open(view);
			await expect.poll(() => root.getAttribute("data-state")).toBe("open");
		},
	);

	it("select/sizes: it takes the Input's five sizes", interactive, async () => {
		const view = await mount("sizes", 4);
		const heights = [0, 1, 2, 3, 4].map((index) => {
			expect(rootOf(view, index).getAttribute("data-size")).toBe(
				["xs", "sm", "md", "lg", "xl"][index],
			);
			return rootOf(view, index).getBoundingClientRect().height;
		});
		for (let index = 1; index < heights.length; index++) {
			expect(heights[index]!).toBeGreaterThan(heights[index - 1]!);
		}
	});

	it(
		"select/decorative-icons: icons in the field, the panel and the tags are hidden",
		interactive,
		async () => {
			const view = await mount("icons");
			const root = rootOf(view);
			const icons = root.querySelectorAll("svg");
			expect(icons.length).toBeGreaterThan(4);
			for (const icon of icons) {
				expect(icon.closest('[aria-hidden="true"]'), icon.outerHTML).not.toBeNull();
			}
		},
	);

	it(
		"select/slots: each part can be filled, and the check mark and the remove button stay",
		interactive,
		async () => {
			const view = await mount("icons");
			const root = rootOf(view);
			expect(root.querySelector(':scope > [data-slot="leading"] svg')).not.toBeNull();
			expect(option(view, "Bug").querySelector('[data-slot="icon"] svg')).not.toBeNull();
			expect(option(view, "Bug").querySelector('[data-slot="check"]')).not.toBeNull();
			const tag = root.querySelector('[data-slot="tag"]')!;
			expect(tag.querySelector('[data-slot="icon"][aria-hidden="true"] svg')).not.toBeNull();
			expect(tag.querySelector('[data-slot="remove"]')).not.toBeNull();
		},
	);

	it(
		"select/attributes: form attributes go on the select, and the rest on the root, classes and styles included",
		interactive,
		async () => {
			const view = await mount("attributes");
			const root = rootOf(view);
			expect(root.classList.contains("mine")).toBe(true);
			expect(root.classList.contains("select")).toBe(true);
			expect(root.style.maxWidth).toBe("20rem");
			const select = selectOf(view);
			expect(select.getAttribute("form")).toBe("elsewhere");
			expect(select.getAttribute("autocomplete")).toBe("country");
			expect(select.name).toBe("country");
			// The standard puts these on the active control. Unframework sends a rest spread's class and
			// style with it, so they'd leave the root, which the recipe styles: a gap.
			expect(root.getAttribute("data-testid")).toBe("country-select");
			expect(root.title).toBe("Where you live");
		},
	);

	it(
		"select/dev-warnings: a Select with no name, id or name warns in development",
		interactive,
		async () => {
			const warning = /\[ISelect\]/;
			allowConsole(warning, "The case renders a Select with no name.");
			await mountScenario(SelectCase, "nameless");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)).length)
				.toBeGreaterThan(0);
		},
	);

	it("select/dev-warnings: a named Select keeps quiet", interactive, async () => {
		await mount("field");
		await frames();
		expect(capturedConsole().filter((entry) => /\[ISelect\]/.test(entry.message))).toEqual([]);
	});

	it(
		"select/native-fallback: on a coarse pointer the select stays the control, with the same value and form",
		interactive,
		async () => {
			coarsePointer();
			const view = await mountScenario(SelectCase, "multiple");
			await frames();
			await frames();
			const select = selectOf(view);
			expect(select.getAttribute("data-slot")).toBe("control");
			expect(select.id).toBe("countries");
			expect(select.getAttribute("aria-label")).toBe("Countries");
			expect(select.tabIndex).toBe(0);
			expect(buttonOf(view).getAttribute("aria-hidden")).toBe("true");
			expect(buttonOf(view).tabIndex).toBe(-1);
			expect(values(view)).toEqual(["fr", "de"]);
			select.options[3]!.selected = true;
			select.dispatchEvent(new Event("change", { bubbles: true }));
			await expect
				.poll(() => view.emitted("valueChange")?.at(-1))
				.toEqual([JSON.stringify(["fr", "de", "nz"])]);
		},
	);

	it(
		"select/panel-fits: at 320 × 256 the panel flips, shrinks into the screen and is as wide as its field",
		interactive,
		async () => {
			await page.viewport(320, 256);
			const view = await mount("long");
			const root = rootOf(view);
			// Moves the field to the screen's foot, so the panel has room only above it.
			const frame = view.container.querySelector<HTMLElement>("div")!;
			frame.style.paddingTop = `${24 + 200 - root.getBoundingClientRect().top}px`;
			await open(view);
			const panel = panelOf(view);
			await frames();
			const box = panel.getBoundingClientRect();
			const field = root.getBoundingClientRect();
			expect(box.top).toBeGreaterThanOrEqual(0);
			expect(box.bottom).toBeLessThanOrEqual(256);
			expect(box.left).toBeGreaterThanOrEqual(0);
			expect(box.right).toBeLessThanOrEqual(320);
			expect(box.bottom).toBeLessThanOrEqual(field.top + 1);
			expect(Math.round(box.width)).toBeGreaterThanOrEqual(Math.round(Math.min(field.width, 288)));
			expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
		},
	);
});
