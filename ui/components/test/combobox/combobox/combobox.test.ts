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

import { matches } from "../../../src/components/combobox/match";
import ComboboxCase from "./ComboboxCase.uf.tsx";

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
afterEach(() => page.viewport(SCREEN.width, SCREEN.height));

/** Longer than the pause before the count is read, so nothing more is on its way. */
const PAST_THE_PAUSE = 1700;

type Page = Pick<View, "container">;
const inputOf = (view: Page, index = 0) =>
	view.container.querySelectorAll<HTMLInputElement>('input[role="combobox"]')[index]!;
const rootOf = (view: Page, index = 0) => inputOf(view, index).parentElement!;
const selectOf = (view: Page, index = 0) =>
	rootOf(view, index).querySelector<HTMLSelectElement>(":scope > select")!;
const toggleOf = (view: Page, index = 0) =>
	rootOf(view, index).querySelector<HTMLButtonElement>(':scope > button[data-slot="arrow"]')!;
const panelOf = (view: Page, index = 0) =>
	rootOf(view, index).querySelector<HTMLElement>(':scope > [role="listbox"]')!;
const optionsOf = (view: Page, index = 0) =>
	Array.from(panelOf(view, index).querySelectorAll<HTMLElement>('[role="option"]'));
const labelsOf = (view: Page, index = 0) =>
	optionsOf(view, index).map((element) => element.textContent?.trim());
const option = (view: Page, label: string, index = 0) =>
	optionsOf(view, index).find((element) => element.textContent?.trim() === label)!;
const removeButtons = (view: Page) =>
	Array.from(rootOf(view).querySelectorAll<HTMLButtonElement>('[data-slot="remove"]'));
const byId = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`:is(button, form, dialog)[id="${id}"]`)!;
const formOf = (view: Page) => byId(view, "order") as HTMLFormElement;
const isOpen = (view: Page, index = 0) => panelOf(view, index).matches(":popover-open");
/** The label of the highlighted option, through the text field's `aria-activedescendant`. */
const highlighted = (view: Page) => {
	const id = inputOf(view).getAttribute("aria-activedescendant");
	return id ? document.getElementById(id)?.textContent?.trim() : undefined;
};
const values = (view: Page, index = 0) =>
	Array.from(selectOf(view, index).selectedOptions, (selected) => selected.value).filter(Boolean);
const lastValue = (view: View) => view.emitted("valueChange")?.at(-1)?.[0];

const mount = (scenario: string) => mountScenario(ComboboxCase, scenario);

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
/** The next task, with none of the delay a timer adds. */
const nextTask = () =>
	new Promise<void>((resolve) => {
		const { port1, port2 } = new MessageChannel();
		port1.addEventListener("message", () => resolve(), { once: true });
		port1.start();
		port2.postMessage(undefined);
	});
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The last message in the live region the components share, which keeps each one a few seconds. */
const announced = () =>
	document.querySelector("[data-inkline-announcer]")?.lastElementChild?.textContent ?? "";

const opened = (view: Page, index = 0) => expect.poll(() => isOpen(view, index)).toBe(true);
const closed = (view: Page, index = 0) => expect.poll(() => isOpen(view, index)).toBe(false);

/** Types into the text field from its end, as people do, and waits for the list to follow. */
async function type(view: Page, text: string, index = 0) {
	inputOf(view, index).focus();
	await userEvent.keyboard(text);
	await frames();
}

/** Selects the text there is, so what's typed next replaces it. */
async function replace(view: Page, text: string, index = 0) {
	inputOf(view, index).focus();
	inputOf(view, index).select();
	await userEvent.keyboard(text);
	await frames();
}

describeTargets("combobox/combobox", () => {
	it("combobox/deterministic-dom: the server's markup holds the text field, its value and every option", async () => {
		const view = await mount("picked");
		const input = inputOf(view);
		expect(input.id).toBe("country");
		expect(input.value).toBe("Spain");
		expect(input.getAttribute("aria-controls")).toBe("country-panel");
		expect(panelOf(view).id).toBe("country-panel");
		expect(optionsOf(view).map((element) => element.id)).toEqual([
			"country-option-0",
			"country-option-1",
			"country-option-2",
			"country-option-3",
			"country-option-4",
		]);
		expect(selectOf(view).name).toBe("country");
		expect(values(view)).toEqual(["es"]);
	});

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
				"custom",
				"creatable",
				"form",
				"field",
				"field-disabled",
				// Not "disabled": its dimmed tags fall below 4.5:1, which WCAG 1.4.3 allows for a control
				// people can't use, and axe flags. `combobox/disabled-readonly` checks it.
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
		"combobox/role-and-name: it's a combobox named by its label, its panel takes the name, and its options are named",
		interactive,
		async () => {
			const view = await mount("field");
			await expect.element(page.getByRole("combobox", { name: "Country" })).toBeInTheDocument();
			await type(view, "s");
			await opened(view);
			expect(panelOf(view).getAttribute("aria-label")).toBe(
				inputOf(view).labels![0]!.textContent?.trim(),
			);
			await expect.element(page.getByRole("option", { name: "Spain" })).toBeVisible();
		},
	);

	it(
		"combobox/editable-pattern: the text field points to its listbox and follows it open and closed",
		interactive,
		async () => {
			const view = await mount("default");
			const input = inputOf(view);
			expect(input.type).toBe("text");
			expect(input.getAttribute("aria-autocomplete")).toBe("list");
			expect(input.getAttribute("aria-controls")).toBe(panelOf(view).id);
			expect(input.getAttribute("aria-expanded")).toBe("false");
			await type(view, "s");
			await expect.poll(() => input.getAttribute("aria-expanded")).toBe("true");
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => input.getAttribute("aria-expanded")).toBe("false");
		},
	);

	it(
		"combobox/focus-in-text: focus stays in the text while aria-activedescendant follows the highlight",
		interactive,
		async () => {
			const view = await mount("default");
			const input = inputOf(view);
			input.focus();
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("France");
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("Germany");
			expect(option(view, "Germany").getAttribute("data-active")).toBe("true");
			expect(document.activeElement).toBe(input);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => input.hasAttribute("aria-activedescendant")).toBe(false);
		},
	);

	it(
		"combobox/open-on-request: focus and a press in the text don't open it, and typing, the arrows and the toggle do",
		interactive,
		async () => {
			const view = await mount("default");
			await userEvent.click(inputOf(view));
			await frames();
			expect(document.activeElement).toBe(inputOf(view));
			expect(isOpen(view)).toBe(false);
			for (const key of ["s", "{ArrowDown}", "{ArrowUp}", "{Alt>}{ArrowDown}{/Alt}"]) {
				await userEvent.keyboard(key);
				await opened(view);
				await userEvent.keyboard("{Escape}");
				await closed(view);
			}
			await userEvent.click(toggleOf(view));
			await opened(view);
			expect(document.activeElement).toBe(inputOf(view));
			await userEvent.click(toggleOf(view));
			await closed(view);
		},
	);

	it(
		"combobox/keyboard: ArrowDown opens on the first option, ArrowUp on the last, and Alt+ArrowDown on none",
		interactive,
		async () => {
			const view = await mount("grouped");
			inputOf(view).focus();
			for (const [key, label] of [
				["{ArrowDown}", "France"],
				["{ArrowUp}", "New Zealand"],
				["{Alt>}{ArrowDown}{/Alt}", undefined],
			] as const) {
				await userEvent.keyboard(key);
				await opened(view);
				await expect.poll(() => highlighted(view)).toBe(label);
				await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
				await closed(view);
			}
			expect(values(view)).toEqual([]);
		},
	);

	it(
		"combobox/keyboard: the arrows skip disabled options and stop at the ends",
		interactive,
		async () => {
			const view = await mount("grouped");
			inputOf(view).focus();
			await userEvent.keyboard("{ArrowDown}");
			await opened(view);
			await userEvent.keyboard("{ArrowUp}");
			await expect.poll(() => highlighted(view)).toBe("France");
			await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("New Zealand");
		},
	);

	it("combobox/keyboard: PageDown and PageUp move ten options", interactive, async () => {
		const view = await mount("long");
		inputOf(view).focus();
		await userEvent.keyboard("{ArrowDown}");
		await opened(view);
		await userEvent.keyboard("{PageDown}");
		await expect.poll(() => highlighted(view)).toBe("Iceland");
		await userEvent.keyboard("{PageDown}{PageDown}");
		await expect.poll(() => highlighted(view)).toBe("United Kingdom");
		await userEvent.keyboard("{PageUp}");
		await expect.poll(() => highlighted(view)).toBe("Italy");
	});

	it(
		"combobox/keyboard: Enter picks the highlighted option and closes, and Tab picks it and moves on",
		interactive,
		async () => {
			const view = await mount("default");
			await type(view, "ger{ArrowDown}{Enter}");
			await closed(view);
			await expect.poll(() => inputOf(view).value).toBe("Germany");
			expect(values(view)).toEqual(["de"]);
			expect(document.activeElement).toBe(inputOf(view));
			await replace(view, "spa{ArrowDown}{Tab}");
			await closed(view);
			await expect.poll(() => inputOf(view).value).toBe("Spain");
			await expect.poll(() => lastValue(view)).toBe('"es"');
			expect(document.activeElement?.id).toBe("after");
		},
	);

	it(
		"combobox/keyboard: with multiple, Enter toggles, clears the text and keeps the panel open",
		interactive,
		async () => {
			const view = await mount("multiple");
			await type(view, "spa{ArrowDown}{Enter}");
			await expect.poll(() => values(view)).toEqual(["fr", "de", "es"]);
			expect(isOpen(view)).toBe(true);
			expect(panelOf(view).getAttribute("aria-multiselectable")).toBe("true");
			await expect.poll(() => inputOf(view).value).toBe("");
			await expect.poll(() => highlighted(view)).toBe("Spain");
			expect(option(view, "Spain").getAttribute("aria-selected")).toBe("true");
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => values(view)).toEqual(["fr", "de"]);
		},
	);

	it(
		"combobox/keyboard: Enter that ends an input method's word picks and submits nothing",
		interactive,
		async () => {
			const view = await mount("custom");
			let submits = 0;
			formOf(view).addEventListener("submit", (event) => {
				event.preventDefault();
				submits++;
			});
			await type(view, "ger{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("Germany");
			// Safari ends the word first, and says so with the key's old code alone.
			for (const composing of [{ isComposing: true }, { keyCode: 229 }]) {
				inputOf(view).dispatchEvent(
					new KeyboardEvent("keydown", {
						key: "Enter",
						bubbles: true,
						cancelable: true,
						...composing,
					}),
				);
				await frames();
				expect(isOpen(view)).toBe(true);
				expect(highlighted(view)).toBe("Germany");
			}
			expect(values(view)).toEqual([]);
			expect(submits).toBe(0);
		},
	);

	it(
		"combobox/keyboard: the highlight follows its option as the page changes the list, and goes with it",
		interactive,
		async () => {
			const view = await mount("driven");
			await userEvent.click(toggleOf(view));
			await opened(view);
			await userEvent.keyboard("{ArrowDown}{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("Germany");
			byId(view, "add-austria").click();
			await expect.poll(() => labelsOf(view)[0]).toBe("Austria");
			await expect.poll(() => highlighted(view)).toBe("Germany");
			byId(view, "drop-germany").click();
			await expect.poll(() => labelsOf(view)).not.toContain("Germany");
			await expect.poll(() => highlighted(view)).toBeUndefined();
		},
	);

	it("combobox/keyboard: the panel scrolls to the highlighted option", interactive, async () => {
		const view = await mount("long");
		await userEvent.click(toggleOf(view));
		await opened(view);
		await userEvent.keyboard("{ArrowDown}{PageDown}{PageDown}{PageDown}");
		await expect.poll(() => highlighted(view)).toBe("United Kingdom");
		await frames();
		const panel = panelOf(view).getBoundingClientRect();
		const last = option(view, "United Kingdom").getBoundingClientRect();
		expect(last.bottom).toBeLessThanOrEqual(panel.bottom + 1);
	});

	it(
		"combobox/keyboard: with multiple, Tab keeps what people toggled, and drops text that names nothing",
		interactive,
		async () => {
			const view = await mount("multiple");
			await type(view, "spa{ArrowDown}{Enter}");
			await expect.poll(() => values(view)).toEqual(["fr", "de", "es"]);
			await expect.poll(() => highlighted(view)).toBe("Spain");
			await userEvent.keyboard("nowhere{Tab}");
			await expect.poll(() => inputOf(view).value).toBe("");
			await frames();
			expect(values(view)).toEqual(["fr", "de", "es"]);
			inputOf(view).focus();
			await userEvent.keyboard("{ArrowDown}{Tab}");
			await closed(view);
			await frames();
			expect(values(view)).toEqual(["fr", "de", "es"]);
		},
	);

	it("combobox/keyboard: a key the page has handled does nothing", interactive, async () => {
		const view = await mount("default");
		view.container.addEventListener("keydown", (event) => event.preventDefault(), {
			capture: true,
			once: true,
		});
		inputOf(view).focus();
		await userEvent.keyboard("{ArrowDown}");
		await frames();
		expect(isOpen(view)).toBe(false);
	});

	it(
		"combobox/typing-edits: letters, Space, Home, End and the side arrows edit the text and move no highlight",
		interactive,
		async () => {
			const view = await mount("default");
			const input = inputOf(view);
			await type(view, "ew ");
			expect(input.value).toBe("ew ");
			await opened(view);
			await userEvent.keyboard("{Home}n");
			expect(input.value).toBe("new ");
			expect(input.selectionStart).toBe(1);
			await userEvent.keyboard("{End}z");
			expect(input.value).toBe("new z");
			await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
			expect(input.selectionStart).toBe(3);
			await userEvent.keyboard("{ArrowRight}");
			expect(input.selectionStart).toBe(4);
			await frames();
			expect(highlighted(view)).toBeUndefined();
			await expect.poll(() => labelsOf(view)).toEqual(["New Zealand"]);
			expect(values(view)).toEqual([]);
		},
	);

	it(
		"combobox/manual-selection: typing highlights nothing, so Enter and blur pick nothing",
		interactive,
		async () => {
			const view = await mount("default");
			await type(view, "ger");
			await opened(view);
			await expect.poll(() => labelsOf(view)).toEqual(["Germany"]);
			expect(highlighted(view)).toBeUndefined();
			await userEvent.keyboard("{Enter}");
			await closed(view);
			await expect.poll(() => inputOf(view).value).toBe("");
			await userEvent.keyboard("fra");
			await opened(view);
			byId(view, "after").focus();
			await closed(view);
			await expect.poll(() => inputOf(view).value).toBe("");
			expect(values(view)).toEqual([]);
			expect(view.emitted("valueChange") ?? []).toEqual([]);
		},
	);

	it("combobox/manual-selection: typing after a highlight drops it", interactive, async () => {
		const view = await mount("default");
		await type(view, "n{ArrowDown}");
		await expect.poll(() => highlighted(view)).toBe("France");
		await userEvent.keyboard("c");
		await expect.poll(() => labelsOf(view)).toEqual(["France"]);
		await expect.poll(() => highlighted(view)).toBeUndefined();
	});

	it(
		"combobox/settle-text: an option's label typed in full picks it, whatever its case and accents",
		interactive,
		async () => {
			const view = await mount("long");
			await type(view, "MEXICO");
			await userEvent.tab();
			await expect.poll(() => inputOf(view).value).toBe("México");
			expect(values(view)).toEqual(["mx"]);
			await expect.poll(() => lastValue(view)).toBe('"mx"');
		},
	);

	it(
		"combobox/settle-text: other text goes back to the value's label, and empty text clears the value",
		interactive,
		async () => {
			const view = await mount("picked");
			await replace(view, "nowhere");
			await userEvent.tab();
			await expect.poll(() => inputOf(view).value).toBe("Spain");
			expect(values(view)).toEqual(["es"]);
			await replace(view, "{Backspace}");
			await userEvent.tab();
			await expect.poll(() => lastValue(view)).toBe('""');
			expect(values(view)).toEqual([]);
			expect(inputOf(view).value).toBe("");
		},
	);

	it("combobox/settle-text: a disabled option's label doesn't pick it", interactive, async () => {
		const view = await mount("grouped");
		await type(view, "Australia");
		await userEvent.tab();
		await expect.poll(() => inputOf(view).value).toBe("");
		expect(values(view)).toEqual([]);
	});

	it(
		"combobox/settle-text: text the browser fills in without focus settles at once and opens nothing",
		interactive,
		async () => {
			const view = await mount("default");
			const input = inputOf(view);
			input.value = "portugal";
			input.dispatchEvent(new Event("input", { bubbles: true }));
			input.dispatchEvent(new Event("change", { bubbles: true }));
			await expect.poll(() => values(view)).toEqual(["pt"]);
			await expect.poll(() => input.value).toBe("Portugal");
			expect(isOpen(view)).toBe(false);
		},
	);

	it(
		"combobox/opt-in-values: allowCustomValue keeps typed text and submits it, and an option as its value",
		interactive,
		async () => {
			const view = await mount("custom");
			await type(view, "Atlantis");
			await userEvent.tab();
			await expect.poll(() => lastValue(view)).toBe('"Atlantis"');
			expect(inputOf(view).value).toBe("Atlantis");
			expect(new FormData(formOf(view)).getAll("country")).toEqual(["Atlantis"]);
			await replace(view, "france");
			await userEvent.tab();
			await expect.poll(() => new FormData(formOf(view)).getAll("country")).toEqual(["fr"]);
			expect(inputOf(view).value).toBe("France");
		},
	);

	it(
		"combobox/opt-in-values: allowCustomValue takes a correction of only case or accents as typed",
		interactive,
		async () => {
			const view = await mount("custom");
			const sent = () => new FormData(formOf(view)).getAll("country");
			for (const text of ["cafe", "Cafe", "Caf\u00e9"]) {
				await replace(view, `${text}{Tab}`);
				await expect.poll(sent).toEqual([text]);
				expect(inputOf(view).value).toBe(text);
			}
			// An option keeps its own label, however people type it.
			await replace(view, "france{Tab}");
			await expect.poll(sent).toEqual(["fr"]);
			await replace(view, "FRANCE{Tab}");
			await expect.poll(() => inputOf(view).value).toBe("France");
			expect(sent()).toEqual(["fr"]);
		},
	);

	it(
		"combobox/opt-in-values: with allowCustomValue, text people didn't change keeps its value",
		interactive,
		async () => {
			const view = await mount("own-text");
			expect(values(view)).toEqual(["france"]);
			inputOf(view).focus();
			await userEvent.keyboard("{Tab}");
			await frames();
			expect(values(view)).toEqual(["france"]);
			// An option that has left the list still keeps its label.
			await replace(view, "germany{Tab}");
			await expect.poll(() => values(view)).toEqual(["de"]);
			byId(view, "drop-germany").click();
			await frames();
			await replace(view, "GERMANY{Tab}");
			await expect.poll(() => inputOf(view).value).toBe("Germany");
			expect(values(view)).toEqual(["de"]);
		},
	);

	it(
		"combobox/opt-in-values: allowCustomValue doesn't keep text that's an option's value",
		interactive,
		async () => {
			const view = await mount("custom");
			await type(view, "es{Tab}");
			await expect.poll(() => inputOf(view).value).toBe("");
			expect(values(view)).toEqual([]);
		},
	);

	it(
		"combobox/create-event: the create option comes last, fires create and picks what people typed",
		interactive,
		async () => {
			const view = await mount("creatable");
			await type(view, "Do");
			await expect.poll(() => labelsOf(view)).toEqual(["Docs", 'Create "Do"']);
			await userEvent.keyboard("{ArrowUp}");
			await expect.poll(() => highlighted(view)).toBe('Create "Do"');
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => view.emitted("create")).toEqual([["Do"]]);
			await expect.poll(() => lastValue(view)).toBe('"Do"');
			await closed(view);
			expect(inputOf(view).value).toBe("Do");
			expect(new FormData(formOf(view)).getAll("label")).toEqual(["Do"]);
		},
	);

	it(
		"combobox/create-event: with multiple it adds a tag, and a label that exists offers no create option",
		interactive,
		async () => {
			const view = await mount("creatable-multiple");
			await type(view, "docs");
			await expect.poll(() => labelsOf(view)).toEqual(["Docs"]);
			await replace(view, "urgent");
			await userEvent.click(option(view, 'Create "urgent"'));
			await expect.poll(() => view.emitted("create")).toEqual([["urgent"]]);
			await expect.poll(() => lastValue(view)).toBe('["bug","urgent"]');
			expect(new FormData(formOf(view)).getAll("labels")).toEqual(["bug", "urgent"]);
			expect(rootOf(view).querySelectorAll('[data-slot="tag"]')).toHaveLength(2);
			expect(isOpen(view)).toBe(true);
		},
	);

	it(
		"combobox/create-event: an option's value, or text that's picked, offers no create option",
		interactive,
		async () => {
			const named = await mount("named");
			await type(named, "es");
			await opened(named);
			expect(labelsOf(named)).toEqual([]);
			const view = await mount("creatable-multiple");
			await type(view, "urgent{ArrowDown}{Enter}");
			await expect.poll(() => lastValue(view)).toBe('["bug","urgent"]');
			await type(view, "urgent");
			await frames();
			expect(labelsOf(view)).toEqual([]);
		},
	);

	it(
		"combobox/filter: it matches any part of a label, ignoring case and accents",
		interactive,
		async () => {
			const view = await mount("long");
			await type(view, "COTE");
			await expect.poll(() => labelsOf(view)).toEqual(["Côte d'Ivoire"]);
			await replace(view, "çao");
			await expect.poll(() => labelsOf(view)).toEqual(["Curaçao"]);
			await replace(view, "land");
			await expect
				.poll(() => labelsOf(view))
				.toEqual(["Finland", "Iceland", "Ireland", "New Zealand", "Switzerland"]);
		},
	);

	it("combobox/filter: vowel signs count, since dropping one makes another word", () => {
		expect(matches("\u0915\u0940", "\u0915\u093e")).toBe(false);
		expect(matches("\u0e01\u0e34", "\u0e01\u0e35")).toBe(false);
		expect(matches("\u0419\u043e\u0434", "\u0438\u043e\u0434")).toBe(true);
	});

	it("combobox/filter: spaces at the ends of the text don't count", interactive, async () => {
		const view = await mount("default");
		await type(view, " spain ");
		await expect.poll(() => labelsOf(view)).toEqual(["Spain"]);
	});

	it(
		"combobox/filter: groups with no match go, and separators with nothing on one side",
		interactive,
		async () => {
			const view = await mount("grouped");
			const parts = () =>
				[
					...panelOf(view).querySelectorAll('[data-slot="group-label"], [data-slot="separator"]'),
				].map((part) => part.textContent?.trim() || "—");
			await expect.poll(parts).toEqual(["Europe", "—", "Oceania"]);
			await type(view, "zea");
			await expect.poll(parts).toEqual(["Oceania"]);
			await replace(view, "a");
			await expect.poll(parts).toEqual(["Europe", "—", "Oceania"]);
			await replace(view, "spa");
			await expect.poll(parts).toEqual(["Europe"]);
		},
	);

	it(
		"combobox/filter: on a picked value it opens with every option, and marks the picked one",
		interactive,
		async () => {
			const view = await mount("picked");
			await userEvent.click(toggleOf(view));
			await opened(view);
			expect(labelsOf(view)).toHaveLength(5);
			expect(option(view, "Spain").getAttribute("aria-selected")).toBe("true");
		},
	);

	it(
		"combobox/custom-filter: with filter off, the page narrows the options from text, and the value keeps its label",
		interactive,
		async () => {
			const view = await mount("remote");
			await type(view, "p");
			await expect.poll(() => view.emitted("textChange")?.at(-1)).toEqual(["p"]);
			await expect.poll(() => labelsOf(view)).toEqual(["Portugal"]);
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await expect.poll(() => lastValue(view)).toBe('"pt"');
			await frames();
			expect(inputOf(view).value).toBe("Portugal");
			expect(values(view)).toEqual(["pt"]);
			await replace(view, "fr");
			await expect.poll(() => labelsOf(view)).toEqual(["France"]);
			await userEvent.tab();
			await expect.poll(() => inputOf(view).value).toBe("Portugal");
		},
	);

	it(
		"combobox/deterministic-dom: options keep their ids as the list narrows",
		interactive,
		async () => {
			const view = await mount("grouped");
			await type(view, "z");
			expect(optionsOf(view).map((element) => element.id)).toEqual(["destination-option-3"]);
			expect(panelOf(view).querySelector('[role="group"]')!.getAttribute("aria-labelledby")).toBe(
				"destination-group-2",
			);
		},
	);

	it(
		"combobox/no-results: the panel says nothing matches, in text that's no option, and it's announced",
		interactive,
		async () => {
			const view = await mount("default");
			await type(view, "xyz");
			await opened(view);
			expect(optionsOf(view)).toHaveLength(0);
			const empty = panelOf(view).querySelector<HTMLElement>('[data-slot="empty"]')!;
			expect(empty.textContent).toBe("No results");
			expect(empty.getAttribute("aria-hidden")).toBe("true");
			await expect.poll(announced, { timeout: 4000 }).toBe("No results");
		},
	);

	it(
		"combobox/result-count: the count is read once typing pauses, and not on every key",
		interactive,
		async () => {
			const view = await mount("long");
			inputOf(view).focus();
			await frames();
			const region = document.querySelector("[data-inkline-announcer]")!;
			const heard: Array<string> = [];
			const observer = new MutationObserver((records) => {
				for (const record of records) {
					for (const node of record.addedNodes) {
						heard.push(node.textContent ?? "");
					}
				}
			});
			observer.observe(region, { childList: true });
			await userEvent.keyboard("l");
			await wait(200);
			await userEvent.keyboard("a");
			await wait(200);
			await userEvent.keyboard("n");
			await wait(200);
			await userEvent.keyboard("d");
			await wait(PAST_THE_PAUSE);
			expect(heard).toEqual(["5 results"]);
			await replace(view, "spa");
			await wait(PAST_THE_PAUSE);
			observer.disconnect();
			expect(heard).toEqual(["5 results", "1 result"]);
		},
	);

	it(
		"combobox/escape: it closes the panel, then clears the text, and goes no further",
		interactive,
		async () => {
			const view = await mount("picked");
			let reached = 0;
			const listener = (event: KeyboardEvent) => {
				if (event.key === "Escape") {
					reached++;
				}
			};
			window.addEventListener("keydown", listener);
			await type(view, "x");
			await opened(view);
			await userEvent.keyboard("{Escape}");
			await closed(view);
			expect(inputOf(view).value).toBe("Spainx");
			expect(values(view)).toEqual(["es"]);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => inputOf(view).value).toBe("");
			await expect.poll(() => values(view)).toEqual([]);
			expect(reached).toBe(0);
			await userEvent.keyboard("{Escape}");
			window.removeEventListener("keydown", listener);
			expect(reached).toBe(1);
		},
	);

	it("combobox/escape: with multiple, it clears the text and no value", interactive, async () => {
		const view = await mount("multiple");
		await type(view, "s{Escape}{Escape}");
		await expect.poll(() => inputOf(view).value).toBe("");
		await frames();
		expect(values(view)).toEqual(["fr", "de"]);
	});

	it(
		"combobox/escape: in a Dialog, the panel closes, then the text clears, then the Dialog closes",
		interactive,
		async () => {
			const view = await mount("dialog");
			await type(view, "fra");
			await opened(view);
			await userEvent.keyboard("{Escape}");
			await closed(view);
			expect(inputOf(view).value).toBe("fra");
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => inputOf(view).value).toBe("");
			await frames();
			expect(view.container.querySelector("dialog")!.open).toBe(true);
			expect(view.emitted("dialogClose") ?? []).toEqual([]);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => view.emitted("dialogClose")?.length).toBe(1);
		},
	);

	it(
		"combobox/escape: a Dialog that closes takes the open panel with it",
		interactive,
		async () => {
			const view = await mount("dialog");
			await type(view, "fra");
			await opened(view);
			// Not every browser fires `blur` as the focused text disappears, so this does without.
			const stop = (event: Event) => event.stopImmediatePropagation();
			window.addEventListener("blur", stop, { capture: true });
			view.container.querySelector("dialog")!.close();
			await closed(view);
			window.removeEventListener("blur", stop, { capture: true });
		},
	);

	it(
		"combobox/press-outside: a press outside closes it, and one in its text doesn't",
		interactive,
		async () => {
			const view = await mount("default");
			await type(view, "an");
			await opened(view);
			await userEvent.click(inputOf(view));
			await frames();
			expect(isOpen(view)).toBe(true);
			await userEvent.click(byId(view, "before"));
			await closed(view);
		},
	);

	it(
		"combobox/press-outside: a press on an option picks it and keeps focus in the text",
		interactive,
		async () => {
			const view = await mount("default");
			await type(view, "an");
			await userEvent.click(option(view, "France"));
			await closed(view);
			await expect.poll(() => inputOf(view).value).toBe("France");
			expect(document.activeElement).toBe(inputOf(view));
			expect(values(view)).toEqual(["fr"]);
		},
	);

	it(
		"combobox/press-outside: a press on the field around the text focuses the text",
		interactive,
		async () => {
			const view = await mount("multiple");
			await userEvent.click(rootOf(view).querySelector('[data-slot="tag"]')!);
			expect(document.activeElement).toBe(inputOf(view));
			expect(isOpen(view)).toBe(false);
		},
	);

	it(
		"combobox/press-outside: a press on a disabled option picks nothing",
		interactive,
		async () => {
			const view = await mount("grouped");
			await userEvent.click(toggleOf(view));
			await opened(view);
			option(view, "Australia").click();
			await frames();
			expect(isOpen(view)).toBe(true);
			expect(values(view)).toEqual([]);
		},
	);

	it(
		"combobox/removable-tags: a tag's button removes it, focus moves to the next, and then to the text",
		interactive,
		async () => {
			const view = await mount("multiple");
			expect(removeButtons(view).map((button) => button.getAttribute("aria-label"))).toEqual([
				"Remove France",
				"Remove Germany",
			]);
			await userEvent.click(removeButtons(view)[0]!);
			await expect.poll(() => values(view)).toEqual(["de"]);
			await expect
				.poll(() => document.activeElement?.getAttribute("aria-label"))
				.toBe("Remove Germany");
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => values(view)).toEqual([]);
			await expect.poll(() => document.activeElement).toBe(inputOf(view));
		},
	);

	it(
		"combobox/removable-tags: Backspace removes the last value in empty text, and edits text otherwise",
		interactive,
		async () => {
			const view = await mount("multiple");
			await type(view, "s{Backspace}");
			expect(values(view)).toEqual(["fr", "de"]);
			await userEvent.keyboard("{Backspace}");
			await expect.poll(() => values(view)).toEqual(["fr"]);
			expect(document.activeElement).toBe(inputOf(view));
		},
	);

	it("combobox/announce-removal: a removed value is announced", interactive, async () => {
		const view = await mount("multiple");
		await userEvent.click(removeButtons(view)[1]!);
		await expect.poll(announced).toBe("Germany removed");
	});

	it(
		"combobox/in-a-field: the Field's label, hint, error, invalid and required state reach the text field",
		interactive,
		async () => {
			const view = await mount("field");
			const input = inputOf(view);
			const label = view.container.querySelector<HTMLLabelElement>("label")!;
			expect(label.htmlFor).toBe(input.id);
			const describedby = input.getAttribute("aria-describedby")!.split(" ");
			for (const id of describedby) {
				expect(document.getElementById(id)).not.toBeNull();
			}
			expect(input.getAttribute("aria-invalid")).toBe("true");
			expect(input.getAttribute("aria-required")).toBe("true");
			expect(selectOf(view).required).toBe(true);
			await userEvent.click(label);
			await frames();
			expect(document.activeElement).toBe(input);
			expect(isOpen(view)).toBe(false);
		},
	);

	it("combobox/in-a-field: a disabled Field disables it", interactive, async () => {
		const view = await mount("field-disabled");
		expect(inputOf(view).disabled).toBe(true);
		expect(selectOf(view).disabled).toBe(true);
		expect(toggleOf(view).disabled).toBe(true);
	});

	it(
		"combobox/native-form: it submits an option as its value, several under one name, and typed text as typed",
		interactive,
		async () => {
			const view = await mount("form");
			const data = () => new FormData(formOf(view));
			expect(data().has("country")).toBe(false);
			expect(data().getAll("countries")).toEqual(["es"]);
			expect(data().getAll("city")).toEqual(["Lyon"]);
			await type(view, "por{ArrowDown}{Enter}");
			await expect.poll(() => data().getAll("country")).toEqual(["pt"]);
			await type(view, "fra{ArrowDown}{Enter}", 1);
			await expect.poll(() => data().getAll("countries")).toEqual(["fr", "es"]);
		},
	);

	it(
		"combobox/native-form: required and empty blocks the submit, and focus reaches the text",
		interactive,
		async () => {
			const view = await mount("form");
			expect(selectOf(view).validity.valueMissing).toBe(true);
			await userEvent.click(byId(view, "send"));
			await expect.poll(() => document.activeElement).toBe(inputOf(view));
			await type(view, "spa{ArrowDown}{Enter}");
			await expect.poll(() => selectOf(view).validity.valueMissing).toBe(false);
		},
	);

	it(
		"combobox/native-form: a reset returns the first values and the text, with no change event",
		interactive,
		async () => {
			const view = await mount("form");
			await type(view, "por{ArrowDown}{Enter}");
			await type(view, "fra{ArrowDown}{Enter}{Escape}", 1);
			await replace(view, "Paris{Tab}", 2);
			const data = () => new FormData(formOf(view));
			await expect.poll(() => data().getAll("city")).toEqual(["par"]);
			let changes = 0;
			formOf(view).addEventListener("change", () => changes++);
			await userEvent.click(byId(view, "reset"));
			await expect.poll(() => data().getAll("countries")).toEqual(["es"]);
			await expect.poll(() => data().has("country")).toBe(false);
			await expect.poll(() => data().getAll("city")).toEqual(["Lyon"]);
			await expect.poll(() => inputOf(view).value).toBe("");
			await expect.poll(() => inputOf(view, 2).value).toBe("Lyon");
			await expect.poll(() => rootOf(view, 1).querySelectorAll('[data-slot="tag"]').length).toBe(1);
			await frames();
			expect(changes).toBe(0);
		},
	);

	it(
		"combobox/native-form: Enter in the closed field submits once, with the text settled first",
		interactive,
		async () => {
			const view = await mount("custom");
			const sent: Array<Array<FormDataEntryValue>> = [];
			formOf(view).addEventListener("submit", (event) => {
				event.preventDefault();
				sent.push(new FormData(formOf(view)).getAll("country"));
			});
			await type(view, "Atlantis{Escape}");
			await closed(view);
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => sent).toEqual([["Atlantis"]]);
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => sent).toHaveLength(2);
		},
	);

	it(
		"combobox/native-form: a reset has the first values in the form at once",
		interactive,
		async () => {
			const view = await mount("form");
			await type(view, "fra{ArrowDown}{Enter}{Escape}", 1);
			const data = () => new FormData(formOf(view)).getAll("countries");
			await expect.poll(data).toEqual(["fr", "es"]);
			// Not `form.reset()`, since the Reset button's id takes that name.
			HTMLFormElement.prototype.reset.call(formOf(view));
			expect(data()).toEqual(["es"]);
		},
	);

	it(
		"combobox/native-form: a reset closes the panel, and one the page cancels changes nothing",
		interactive,
		async () => {
			const view = await mount("form");
			const reset = () => HTMLFormElement.prototype.reset.call(formOf(view));
			await type(view, "por{ArrowDown}{Enter}");
			await expect.poll(() => values(view)).toEqual(["pt"]);
			formOf(view).addEventListener("reset", (event) => event.preventDefault(), { once: true });
			reset();
			await wait(50);
			expect(inputOf(view).value).toBe("Portugal");
			expect(values(view)).toEqual(["pt"]);
			await userEvent.click(toggleOf(view));
			await opened(view);
			reset();
			await closed(view);
			await expect.poll(() => values(view)).toEqual([]);
		},
	);

	it("combobox/native-form: another form's reset changes nothing", interactive, async () => {
		const view = await mount("other-form");
		await type(view, "spain{Tab}");
		await expect.poll(() => values(view)).toEqual(["es"]);
		formOf(view).reset();
		await wait(50);
		expect(values(view)).toEqual(["es"]);
		expect(inputOf(view).value).toBe("Spain");
	});

	it(
		"combobox/native-form: with multiple, Enter on the label of a picked option submits",
		interactive,
		async () => {
			const view = await mount("creatable-multiple");
			let submits = 0;
			formOf(view).addEventListener("submit", (event) => {
				event.preventDefault();
				submits++;
			});
			await type(view, "bug{Escape}{Enter}");
			await expect.poll(() => submits).toBe(1);
			expect(values(view)).toEqual(["bug"]);
		},
	);

	it(
		"combobox/native-form: Enter submits the form that form names, and not the one around it",
		interactive,
		async () => {
			const view = await mount("other-form");
			const sent: Array<string> = [];
			for (const id of ["order", "address"]) {
				byId(view, id).addEventListener("submit", (event) => {
					event.preventDefault();
					const [value] = new FormData(event.target as HTMLFormElement).getAll("country");
					sent.push(`${id}:${typeof value === "string" ? value : ""}`);
				});
			}
			inputOf(view).focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => sent).toEqual(["address:"]);
			await type(view, "spain{Escape}{Enter}");
			await expect.poll(() => sent).toEqual(["address:", "address:es"]);
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => sent).toEqual(["address:", "address:es", "address:es"]);
		},
	);

	it(
		"combobox/native-form: Enter with a new value submits only where Enter in a text field would",
		interactive,
		async () => {
			const view = await mount("custom");
			const form = formOf(view);
			let submits = 0;
			form.addEventListener("submit", (event) => {
				event.preventDefault();
				submits++;
			});
			const enter = async (text: string) => {
				await replace(view, `${text}{Escape}{Enter}`);
				await expect.poll(() => values(view)).toEqual([text]);
				await frames();
			};
			const second = document.createElement("input");
			form.append(second);
			await enter("Atlantis");
			expect(submits, "two text fields and no submit button").toBe(0);
			const send = document.createElement("button");
			form.append(send);
			await enter("Avalon");
			expect(submits, "a submit button").toBe(1);
			send.disabled = true;
			await enter("Eldorado");
			expect(submits, "a disabled submit button").toBe(1);
			second.remove();
			send.remove();
		},
	);

	it(
		"combobox/native-events: a pick fires one input and one change from the select, and typing fires none",
		interactive,
		async () => {
			const view = await mount("default");
			const heard: Array<string> = [];
			for (const name of ["input", "change"]) {
				view.container.addEventListener(name, (event) => {
					const target = event.target as HTMLSelectElement;
					heard.push(`${name}:${target.localName}:${target.value}`);
				});
			}
			await type(view, "spa");
			expect(heard).toEqual([]);
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await expect.poll(() => heard).toEqual(["input:select:es", "change:select:es"]);
			await userEvent.tab();
			await frames();
			expect(heard).toHaveLength(2);
			expect(view.emitted("valueChange")).toHaveLength(1);
		},
	);

	it(
		"combobox/value: it binds a string or an array, and the text follows it",
		interactive,
		async () => {
			const view = await mount("driven");
			expect(inputOf(view).value).toBe("Spain");
			await userEvent.click(byId(view, "set-pt"));
			await expect.poll(() => inputOf(view).value).toBe("Portugal");
			await expect.poll(() => values(view)).toEqual(["pt"]);
			await userEvent.click(byId(view, "set-none"));
			await expect.poll(() => inputOf(view).value).toBe("");
			await frames();
			expect(view.emitted("textChange") ?? []).toEqual([]);
			await userEvent.click(byId(view, "set-text"));
			await expect.poll(() => inputOf(view).value).toBe("land");
			await view.unmount();

			const several = await mount("multiple");
			await type(several, "por{ArrowDown}{Enter}");
			await expect.poll(() => lastValue(several)).toBe('["fr","de","pt"]');
		},
	);

	it("combobox/value: text people type right after a pick stays", interactive, async () => {
		const view = await mount("default");
		await type(view, "fra");
		await opened(view);
		const input = inputOf(view);
		option(view, "France").click();
		// In the same task as the pick, so the new value reaches the Combobox after it.
		input.value = "Frances";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		await frames();
		await frames();
		expect(input.value).toBe("Frances");
		expect(values(view)).toEqual(["fr"]);
	});

	it(
		"combobox/value: text people type as the page's own value is being drawn stays",
		interactive,
		async () => {
			const view = await mount("driven");
			const input = inputOf(view);
			input.focus();
			// React runs effects a task or two after it draws, and people can type in between.
			for (const tasks of [1, 2, 3, 4]) {
				byId(view, tasks % 2 ? "set-pt" : "set-none").click();
				for (let task = 0; task < tasks; task++) {
					await nextTask();
				}
				input.value = `typed ${tasks}`;
				input.dispatchEvent(new Event("input", { bubbles: true }));
				await frames();
				await frames();
				expect(input.value).toBe(`typed ${tasks}`);
			}
		},
	);

	it(
		"combobox/value: with multiple, a value the page changes leaves what people are typing",
		interactive,
		async () => {
			const view = await mount("multiple");
			await type(view, "sp");
			byId(view, "drop-france").click();
			await expect.poll(() => values(view)).toEqual(["de"]);
			await frames();
			expect(inputOf(view).value).toBe("sp");
			expect(labelsOf(view)).toEqual(["Spain"]);
		},
	);

	it("combobox/value: it works unbound", interactive, async () => {
		const view = await mount("unbound");
		await type(view, "spa{ArrowDown}{Enter}");
		await expect.poll(() => values(view)).toEqual(["es"]);
		await replace(view, "ger{ArrowDown}{Enter}");
		await expect.poll(() => inputOf(view).value).toBe("Germany");
		await expect.poll(() => values(view)).toEqual(["de"]);
	});

	it(
		"combobox/disabled-readonly: disabled leaves the form and can't open",
		interactive,
		async () => {
			const view = await mount("disabled");
			expect(inputOf(view).disabled).toBe(true);
			expect(selectOf(view).disabled).toBe(true);
			for (const button of removeButtons(view)) {
				expect(button.disabled).toBe(true);
			}
			toggleOf(view).click();
			await frames();
			expect(isOpen(view)).toBe(false);
		},
	);

	it(
		"combobox/disabled-readonly: read-only keeps its value in the form and can't change it",
		interactive,
		async () => {
			const view = await mount("readonly");
			expect(inputOf(view).readOnly).toBe(true);
			expect(removeButtons(view)).toHaveLength(0);
			inputOf(view).focus();
			await userEvent.keyboard("s{ArrowDown}{Backspace}");
			await frames();
			expect(isOpen(view)).toBe(false);
			expect(inputOf(view).value).toBe("");
			expect(values(view)).toEqual(["fr", "de"]);
			expect(selectOf(view).disabled).toBe(false);
		},
	);

	it(
		"combobox/translatable: every string it shows or announces comes through a prop",
		interactive,
		async () => {
			const view = await mount("named");
			expect(toggleOf(view).getAttribute("aria-label")).toBe("Vorschläge");
			expect(removeButtons(view)[0]!.getAttribute("aria-label")).toBe("France entfernen");
			await type(view, "spa");
			await expect.poll(() => labelsOf(view)).toEqual(["Spain", "„spa“ anlegen"]);
			await expect.poll(announced, { timeout: 4000 }).toBe("1 Treffer gefunden");
			await replace(view, "an");
			await expect.poll(announced, { timeout: 4000 }).toBe("3 Treffer");
			await replace(view, "xyz");
			await expect.poll(announced, { timeout: 4000 }).toBe("„xyz“ anlegen");
			await userEvent.click(removeButtons(view)[0]!);
			await expect.poll(announced).toBe("France entfernt");
		},
	);

	it(
		"combobox/data-attributes: the root mirrors its state and size, and the parts carry data-slot",
		interactive,
		async () => {
			const view = await mount("multiple");
			const root = rootOf(view);
			expect(root.getAttribute("data-size")).toBe("md");
			expect(root.getAttribute("data-state")).toBe("closed");
			for (const part of ["native", "control", "tags", "arrow", "panel", "option", "check"]) {
				expect(root.querySelector(`[data-slot="${part}"]`), part).not.toBeNull();
			}
			await userEvent.click(toggleOf(view));
			await expect.poll(() => root.getAttribute("data-state")).toBe("open");
		},
	);

	it(
		"combobox/attributes: each attribute goes on the element that uses it, and the rest on the root",
		interactive,
		async () => {
			const view = await mount("attributes");
			const root = rootOf(view);
			expect(root.classList.contains("mine")).toBe(true);
			expect(root.classList.contains("select")).toBe(true);
			expect(root.classList.contains("combobox")).toBe(true);
			expect(root.style.maxWidth).toBe("20rem");
			expect(selectOf(view).getAttribute("form")).toBe("elsewhere");
			expect(inputOf(view).getAttribute("form")).toBe("elsewhere");
			expect(selectOf(view).name).toBe("country");
			const input = inputOf(view);
			expect(input.id).toBe("country");
			expect(input.name).toBe("");
			expect(input.getAttribute("aria-label")).toBe("Country");
			expect(input.getAttribute("autocomplete")).toBe("country-name");
			// The standard puts these on the text field. Unframework sends a rest spread's class and style
			// with it, so they'd leave the root, which the recipe styles: a gap.
			expect(root.getAttribute("data-testid")).toBe("country-combobox");
			expect(root.title).toBe("Where you live");
		},
	);

	it(
		"combobox/slots: each part can be filled, and the check mark and the remove button stay",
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

	it("combobox/sizes: its five sizes grow, and match its text", interactive, async () => {
		const view = await mount("sizes");
		const heights = ["xs", "sm", "md", "lg", "xl"].map((size, index) => {
			expect(rootOf(view, index).getAttribute("data-size")).toBe(size);
			return rootOf(view, index).getBoundingClientRect().height;
		});
		for (let index = 1; index < heights.length; index++) {
			expect(heights[index]!).toBeGreaterThan(heights[index - 1]!);
		}
	});

	it(
		"combobox/target-size: the toggle takes a press of at least 24 × 24px",
		interactive,
		async () => {
			const view = await mount("sizes");
			const toggle = toggleOf(view);
			const box = toggle.getBoundingClientRect();
			const x = box.left + box.width / 2;
			const y = box.top + box.height / 2;
			for (const [dx, dy] of [
				[-11, 0],
				[11, 0],
				[0, -11],
				[0, 11],
			] as const) {
				expect(document.elementFromPoint(x + dx, y + dy)).toBe(toggle);
			}
		},
	);

	it(
		"combobox/no-layout-shift: opening, filtering and picking leave the field and the page in place",
		interactive,
		async () => {
			const view = await mount("default");
			const box = () => {
				const field = rootOf(view).getBoundingClientRect();
				const after = byId(view, "after").getBoundingClientRect();
				return [field.top, field.left, field.width, field.height, after.top, after.left];
			};
			const before = box();
			await type(view, "an");
			await opened(view);
			expect(box()).toEqual(before);
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await closed(view);
			expect(box()).toEqual(before);
		},
	);

	it(
		"combobox/reflow: at 320 × 256 the panel flips, shrinks into the screen and is as wide as its field",
		interactive,
		async () => {
			await page.viewport(320, 256);
			const view = await mount("long");
			const root = rootOf(view);
			// Moves the field to the screen's foot, so the panel has room only above it.
			const frame = view.container.querySelector<HTMLElement>("div")!;
			frame.style.paddingTop = `${24 + 200 - root.getBoundingClientRect().top}px`;
			await userEvent.click(toggleOf(view));
			await opened(view);
			await frames();
			const panel = panelOf(view);
			const box = panel.getBoundingClientRect();
			const field = root.getBoundingClientRect();
			expect(box.top).toBeGreaterThanOrEqual(0);
			expect(box.bottom).toBeLessThanOrEqual(field.top + 1);
			expect(box.left).toBeGreaterThanOrEqual(0);
			expect(box.right).toBeLessThanOrEqual(320);
			expect(Math.round(box.width)).toBeGreaterThanOrEqual(Math.round(Math.min(field.width, 288)));
			expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
		},
	);

	it("combobox/reflow: the panel keeps its gap each time it opens", interactive, async () => {
		const view = await mount("default");
		const gaps: Array<number> = [];
		for (let time = 0; time < 2; time++) {
			await userEvent.click(toggleOf(view));
			await opened(view);
			await frames();
			gaps.push(
				panelOf(view).getBoundingClientRect().top - rootOf(view).getBoundingClientRect().bottom,
			);
			await userEvent.click(toggleOf(view));
			await closed(view);
		}
		expect(gaps[0]).toBeGreaterThan(2);
		expect(gaps[1]).toBeCloseTo(gaps[0]!, 0);
	});

	it(
		"combobox/keyboard-fit: with an on-screen keyboard up, the panel stays in the part of the screen it leaves",
		interactive,
		async () => {
			const KEYBOARD_TOP = 300;
			const real = window.visualViewport!;
			// Chromium has no on-screen keyboard here, so a viewport that ends above one stands in for it.
			const shrunk = Object.assign(new EventTarget(), {
				width: real.width,
				height: KEYBOARD_TOP,
				offsetLeft: 0,
				offsetTop: 0,
				pageLeft: 0,
				pageTop: 0,
				scale: 1,
			});
			Object.defineProperty(window, "visualViewport", { value: shrunk, configurable: true });
			try {
				const view = await mount("long");
				await type(view, "a");
				await opened(view);
				await frames();
				const box = panelOf(view).getBoundingClientRect();
				expect(box.bottom).toBeLessThanOrEqual(KEYBOARD_TOP);
				expect(box.height).toBeGreaterThan(0);
			} finally {
				Object.defineProperty(window, "visualViewport", { value: real, configurable: true });
			}
		},
	);

	it(
		"combobox/dev-warnings: no name, no id or name, and allowCustomValue with multiple each warn",
		interactive,
		async () => {
			const warning = /\[ICombobox\]/;
			allowConsole(warning, "The cases render a Combobox with each mistake.");
			const warnings = () =>
				capturedConsole()
					.map((entry) => entry.message)
					.filter((message) => warning.test(message));
			await mount("nameless");
			await expect
				.poll(() => warnings().some((text) => text.includes("no accessible name")))
				.toBe(true);
			expect(warnings().some((text) => text.includes("no id or name"))).toBe(true);
			await mount("conflict");
			await expect
				.poll(() => warnings().some((text) => text.includes("allowCustomValue with multiple")))
				.toBe(true);
		},
	);

	it("combobox/dev-warnings: a named Combobox keeps quiet", interactive, async () => {
		await mount("field");
		await frames();
		expect(capturedConsole().filter((entry) => /\[ICombobox\]/.test(entry.message))).toEqual([]);
	});
});
