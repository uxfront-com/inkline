import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount as mountCase,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import type { Command, CommandItem } from "../../../src/components/command-palette/types.ts";
import CommandPaletteCase from "./CommandPaletteCase.uf.tsx";
import type { CommandPaletteCaseProps } from "./CommandPaletteCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe hides a closed palette and scrolls its list. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
	await page.viewport(1280, 800);
});
afterAll(() => sheet?.remove());

/** What a test adds to the page, which has to leave with it. */
const added: Array<() => void> = [];
afterEach(() => {
	for (const remove of added.splice(0)) {
		remove();
	}
	// A message stays in the page's live region for 5 seconds, and would show in the next snapshot.
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

/** Longer than the pause before a screen reader follows the highlight, and before the count. */
const PAST_THE_HEARING_PAUSE = 700;
const PAST_THE_COUNT_PAUSE = 1700;

const APPLE = /Mac|iP/.test(navigator.platform);
const MOD = APPLE ? "Meta" : "Control";
const SHORTCUT = `{${MOD}>}k{/${MOD}}`;

type Page = Pick<View, "container">;
const mount = (props: CommandPaletteCaseProps = {}) => mountCase(CommandPaletteCase, { props });

const dialog = (view: Page, id = "palette") =>
	view.container.querySelector<HTMLDialogElement>(`dialog#${id}`)!;
const isOpen = (view: Page, id = "palette") => dialog(view, id)?.matches(":modal") ?? false;
const field = (view: Page) => dialog(view).querySelector<HTMLInputElement>('[role="combobox"]')!;
const list = (view: Page) => dialog(view).querySelector<HTMLElement>('[role="listbox"]')!;
const options = (view: Page) => [...list(view).querySelectorAll<HTMLElement>('[role="option"]')];
const nameOf = (option: Element | null | undefined) =>
	option?.querySelector('[data-slot="option-label"]')?.textContent?.trim();
const labels = (view: Page) => options(view).map(nameOf);
const option = (view: Page, label: string) =>
	options(view).find((element) => nameOf(element) === label)!;
const highlighted = (view: Page) => nameOf(list(view).querySelector('[data-active="true"]'));
/** The command a screen reader follows, through the text field's `aria-activedescendant`. */
const followed = (view: Page) => {
	const id = field(view).getAttribute("aria-activedescendant");
	return id ? nameOf(document.getElementById(id)) : undefined;
};
const heading = (view: Page) => dialog(view).querySelector("h2")?.textContent?.trim();
const slot = (view: Page, name: string) =>
	dialog(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);
const byId = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`:is(button, input, form)#${id}`)!;
const runs = (view: View) => (view.emitted("run") ?? []).map(([value]) => value);
/** Each message in the live region the components share, which keeps one a few seconds. */
const announced = () =>
	[...(document.querySelector("[data-inkline-announcer]")?.children ?? [])].map(
		(message) => message.textContent,
	);

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const opened = (view: Page) => expect.poll(() => isOpen(view)).toBe(true);
const closed = (view: Page) => expect.poll(() => isOpen(view)).toBe(false);

/** Opens the palette from the page's button, as people do. */
async function open(view: Page) {
	byId(view, "opener").focus();
	await userEvent.keyboard("{Enter}");
	await opened(view);
	await expect.poll(() => document.activeElement).toBe(field(view));
}

/** Mounts it with these props, and opens it. */
async function show(props: CommandPaletteCaseProps = {}) {
	const view = await mount(props);
	await open(view);
	return view;
}

async function type(view: Page, keys: string) {
	await userEvent.keyboard(keys);
	await frames();
	expect(isOpen(view)).toBe(true);
}

/** Opens the page of "Assign to…". */
async function openPage(view: Page) {
	await type(view, "assign");
	await expect.poll(() => highlighted(view)).toBe("Assign to…");
	await userEvent.keyboard("{Enter}");
	await expect.poll(() => heading(view)).toBe("Assign to…");
}

/** Has the page make the next of the case's `steps`, which works behind an open palette too. */
async function next(view: Page) {
	byId(view, "next").click();
	await frames();
}

/** A key the test sends itself, for what a real keyboard can't be made to do. Returns its event. */
function send(target: EventTarget, init: KeyboardEventInit & { keyCode?: number }) {
	const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
	target.dispatchEvent(event);
	return event;
}

const commands = (...names: Array<string>): Array<Command> =>
	names.map((label) => ({ value: label.toLowerCase().replaceAll(" ", "-"), label }));

describeTargets("command-palette/command-palette", () => {
	it("command-palette/deterministic-dom: the server's markup holds every command, with ids from its own", async () => {
		const view = await mountScenario(CommandPaletteCase, "default");
		await view.expectParity("default");
		expect(list(view).id).toBe("palette-list");
		expect(options(view).map((element) => element.id)).toEqual([
			"palette-option-0",
			"palette-option-1",
			"palette-option-2",
			"palette-option-3",
			"palette-option-4",
			"palette-option-5",
		]);
		for (const element of dialog(view).querySelectorAll("[id]")) {
			expect(element.id).toMatch(/^palette-/);
		}
	});

	it("renders each scenario the same on every target", interactive, async () => {
		for (const scenario of ["empty", "loading", "slots", "attributes", "form"]) {
			const view = await mountScenario(CommandPaletteCase, scenario);
			await view.expectParity(scenario);
			expect(isOpen(view)).toBe(false);
			await view.unmount();
		}
	});

	it(
		"command-palette/deterministic-dom: a command keeps its id as the list narrows",
		interactive,
		async () => {
			const view = await show();
			await type(view, "settings");
			await expect.poll(() => labels(view)).toEqual(["Open settings"]);
			expect(options(view)[0]!.id).toBe("palette-option-4");
			// The count is said after a pause, so a snapshot any sooner depends on the machine's speed.
			await expect.poll(announced, { timeout: 5000 }).toEqual(["1 command"]);
			await view.expectParity("narrowed");
		},
	);

	it(
		"command-palette/dialog-and-combobox: it's a modal dialog that holds a combobox and its listbox",
		interactive,
		async () => {
			const view = await show();
			expect(dialog(view).matches(":modal")).toBe(true);
			expect(field(view).type).toBe("text");
			expect(field(view).getAttribute("aria-autocomplete")).toBe("list");
			expect(field(view).getAttribute("aria-expanded")).toBe("true");
			expect(field(view).getAttribute("aria-controls")).toBe(list(view).id);
			expect(dialog(view).contains(list(view))).toBe(true);
		},
	);

	it(
		"command-palette/role-and-name: its dialog, its text field and each command are found by role and name",
		interactive,
		async () => {
			const view = await show();
			await expect.element(page.getByRole("dialog", { name: "Commands" })).toBeVisible();
			await expect.element(page.getByRole("combobox", { name: "Search commands" })).toBeVisible();
			await expect
				.element(page.getByRole("option", { name: "New project", exact: true }))
				.toBeVisible();
			expect(options(view)).toHaveLength(6);
		},
	);

	it("command-palette/visible-title: a visible heading names it", interactive, async () => {
		const view = await show({ title: "Actions" });
		await expect.element(page.getByRole("heading", { name: "Actions", level: 2 })).toBeVisible();
		await expect.element(page.getByRole("dialog", { name: "Actions" })).toBeVisible();
		expect(list(view).getAttribute("aria-label")).toBe("Actions");
	});

	it(
		"command-palette/field-name: the text field has a name apart from its placeholder",
		interactive,
		async () => {
			const view = await show({ label: "Find a command", placeholder: "Type a command" });
			await expect.element(page.getByRole("combobox", { name: "Find a command" })).toBeVisible();
			expect(field(view).placeholder).toBe("Type a command");
		},
	);

	it(
		"command-palette/initial-focus: opening it puts focus in the text field",
		interactive,
		async () => {
			const view = await mount();
			await userEvent.click(byId(view, "opener"));
			await opened(view);
			await expect.poll(() => document.activeElement).toBe(field(view));
		},
	);

	it(
		"command-palette/hidden-when-closed: closed, nobody sees it or finds it",
		interactive,
		async () => {
			const view = await show();
			await userEvent.keyboard("{Escape}");
			await closed(view);
			await expect.poll(() => getComputedStyle(dialog(view)).display).toBe("none");
			expect(page.getByRole("combobox").query()).toBeNull();
			expect(page.getByRole("option").query()).toBeNull();
		},
	);

	it(
		"command-palette/highlight-first: nothing is highlighted on opening, and the best match is as people type",
		interactive,
		async () => {
			const view = await show();
			await frames();
			expect(highlighted(view)).toBeUndefined();
			await type(view, "s");
			await expect.poll(() => highlighted(view)).toBe("Sign out everywhere");
			await type(view, "{Backspace}");
			await expect.poll(() => highlighted(view)).toBeUndefined();
			expect(labels(view)).toHaveLength(6);
		},
	);

	it(
		"command-palette/highlight-first: Enter right after the last letter runs what matches all of it",
		interactive,
		async () => {
			const view = await show();
			await userEvent.keyboard("settings{Enter}");
			await expect.poll(() => runs(view)).toEqual(["settings"]);
		},
	);

	it(
		"command-palette/highlight-first: text the page puts there highlights nothing",
		interactive,
		async () => {
			const view = await show({ typed: "pro" });
			await expect
				.poll(() => labels(view))
				.toEqual(["New project", "Duplicate project", "Archive project"]);
			expect(field(view).value).toBe("pro");
			expect(highlighted(view)).toBeUndefined();
			await userEvent.keyboard("{End}j");
			await expect.poll(() => highlighted(view)).toBe("New project");
		},
	);

	it(
		"command-palette/highlight-current: with filter off, nothing is highlighted until the results are for the text",
		interactive,
		async () => {
			const view = await show({
				filter: false,
				resultsFor: "",
				commands: commands("Alpha", "Beta"),
				steps: [{ resultsFor: "be", commands: commands("Bench", "Beta") }],
			});
			await type(view, "be");
			expect(highlighted(view)).toBeUndefined();
			await userEvent.keyboard("{Enter}");
			await frames();
			expect(runs(view)).toEqual([]);
			expect(isOpen(view)).toBe(true);
			await next(view);
			await expect.poll(() => highlighted(view)).toBe("Bench");
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => runs(view)).toEqual(["bench"]);
		},
	);

	it(
		"command-palette/keep-choice: the highlight stays on the command people moved to, or goes away with it",
		interactive,
		async () => {
			const view = await show({
				commands: commands("Alpha", "Beta", "Gamma"),
				steps: [
					{ commands: commands("Omega", "Alpha", "Beta", "Gamma") },
					{ commands: commands("Omega", "Alpha", "Gamma") },
				],
			});
			await type(view, "{ArrowDown}{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("Beta");
			await next(view);
			await expect.poll(() => labels(view)).toHaveLength(4);
			expect(highlighted(view)).toBe("Beta");
			await expect.poll(() => followed(view)).toBe("Beta");
			await next(view);
			await expect.poll(() => labels(view)).toHaveLength(3);
			expect(highlighted(view)).toBeUndefined();
			expect(followed(view)).toBeUndefined();
			await userEvent.keyboard("{Enter}");
			await frames();
			expect(runs(view)).toEqual([]);
		},
	);

	it(
		"command-palette/hear-typing: a screen reader follows the highlight after a pause, and stops as people delete or move the caret",
		interactive,
		async () => {
			const view = await show();
			await type(view, "pro");
			await expect.poll(() => highlighted(view)).toBe("New project");
			expect(followed(view)).toBeUndefined();
			await expect.poll(() => followed(view)).toBe("New project");
			await type(view, "{Backspace}");
			await expect.poll(() => followed(view)).toBeUndefined();
			await wait(PAST_THE_HEARING_PAUSE);
			expect(followed(view)).toBeUndefined();
			expect(highlighted(view)).toBe("New project");
			await type(view, "{ArrowDown}");
			await expect.poll(() => followed(view)).toBe("Duplicate project");
			await type(view, "{ArrowLeft}");
			await expect.poll(() => followed(view)).toBeUndefined();
			expect(highlighted(view)).toBe("Duplicate project");
		},
	);

	it(
		"command-palette/highlight-selected: the highlighted command alone is selected",
		interactive,
		async () => {
			const view = await show();
			await type(view, "{ArrowDown}{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("Duplicate project");
			expect(options(view).map((element) => element.getAttribute("aria-selected"))).toEqual([
				"false",
				"true",
				"false",
				"false",
				"false",
				"false",
			]);
		},
	);

	it(
		"command-palette/keyboard: the arrows and the page keys move the highlight, past disabled commands, to both ends",
		interactive,
		async () => {
			const view = await show();
			for (const [key, label] of [
				["{ArrowDown}", "New project"],
				["{ArrowUp}", "New project"],
				["{ArrowDown}", "Duplicate project"],
				["{ArrowDown}", "Assign to…"],
				["{PageDown}", "Sign out everywhere"],
				["{ArrowDown}", "Sign out everywhere"],
				["{PageUp}", "New project"],
			] as const) {
				await userEvent.keyboard(key);
				await expect.poll(() => highlighted(view)).toBe(label);
			}
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => runs(view)).toEqual(["new"]);
		},
	);

	it("command-palette/keyboard: ArrowUp starts from the last command", interactive, async () => {
		const view = await show();
		await userEvent.keyboard("{ArrowUp}");
		await expect.poll(() => highlighted(view)).toBe("Sign out everywhere");
	});

	it(
		"command-palette/focus-in-text: focus stays in the text field, and a pointer moves no highlight",
		interactive,
		async () => {
			const view = await show();
			await userEvent.keyboard("{ArrowDown}{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("Duplicate project");
			expect(document.activeElement).toBe(field(view));
			await userEvent.hover(option(view, "Open settings"));
			await frames();
			expect(highlighted(view)).toBe("Duplicate project");
			await userEvent.click(list(view).querySelector('[data-slot="group-label"]')!);
			expect(document.activeElement).toBe(field(view));
		},
	);

	it(
		"command-palette/typing-edits: letters, Space, Home, End and the side arrows edit the text",
		interactive,
		async () => {
			const view = await show();
			await type(view, "ew ");
			expect(field(view).value).toBe("ew ");
			await type(view, "{Home}n");
			expect(field(view).value).toBe("new ");
			expect(field(view).selectionStart).toBe(1);
			await type(view, "{End}p{ArrowLeft}{ArrowLeft}");
			expect(field(view).value).toBe("new p");
			expect(field(view).selectionStart).toBe(3);
			await type(view, "{ArrowRight}");
			expect(field(view).selectionStart).toBe(4);
			await expect.poll(() => highlighted(view)).toBe("New project");
			await expect.poll(() => view.emitted("textChange")?.at(-1)).toEqual(["new p"]);
		},
	);

	it(
		"command-palette/composition: a key an input method takes runs nothing and closes nothing",
		interactive,
		async () => {
			const view = await show();
			await type(view, "new");
			await expect.poll(() => highlighted(view)).toBe("New project");
			// Safari ends the word first, and says so with the key's old code alone.
			for (const composing of [{ isComposing: true }, { keyCode: 229 }]) {
				for (const key of ["Enter", "ArrowDown", "Escape"]) {
					send(field(view), { key, ...composing });
				}
			}
			await frames();
			expect(isOpen(view)).toBe(true);
			expect(highlighted(view)).toBe("New project");
			expect(field(view).value).toBe("new");
			expect(runs(view)).toEqual([]);
		},
	);

	it(
		"command-palette/highlight-in-view: the highlighted command is in full view after each key, and a search starts at the top",
		interactive,
		async () => {
			const names = Array.from({ length: 40 }, (_, index) => `Command ${index + 1}`);
			const view = await show({ commands: commands(...names) });
			const inView = () => {
				const row = list(view).querySelector('[data-active="true"]')?.getBoundingClientRect();
				const box = list(view).getBoundingClientRect();
				return !!row && row.top >= box.top - 0.5 && row.bottom <= box.bottom + 0.5;
			};
			for (const [key, label] of [
				["{PageDown}", "Command 10"],
				["{PageDown}", "Command 20"],
				["{ArrowDown}", "Command 21"],
				["{PageUp}", "Command 11"],
			] as const) {
				await userEvent.keyboard(key);
				await expect.poll(() => highlighted(view)).toBe(label);
				await expect.poll(inView).toBe(true);
			}
			expect(list(view).scrollTop).toBeGreaterThan(0);
			await type(view, "command");
			await expect.poll(() => highlighted(view)).toBe("Command 1");
			await expect.poll(inView).toBe(true);
			await expect.poll(() => list(view).scrollTop).toBeLessThan(10);
		},
	);

	it(
		"command-palette/open-from-anywhere: the shortcut opens it from the page, a button and a text field, and closes it",
		interactive,
		async () => {
			const view = await mount();
			for (const from of [null, byId(view, "opener"), byId(view, "note")]) {
				if (from) {
					from.focus();
				} else {
					(document.activeElement as HTMLElement | null)?.blur();
				}
				await userEvent.keyboard(SHORTCUT);
				await opened(view);
				await expect.poll(() => document.activeElement).toBe(field(view));
				await userEvent.keyboard(SHORTCUT);
				await closed(view);
				if (from) {
					await expect.poll(() => document.activeElement).toBe(from);
				}
			}
			expect(field(view).value).toBe("");
			expect((byId(view, "note") as HTMLInputElement).value).toBe("");
		},
	);

	it(
		"command-palette/open-from-anywhere: holding the shortcut down opens it once, and takes the key from the browser",
		interactive,
		async () => {
			const view = await mount();
			const keys = { key: "k", code: "KeyK", metaKey: APPLE, ctrlKey: !APPLE };
			expect(send(document.body, keys).defaultPrevented).toBe(true);
			await opened(view);
			for (let press = 0; press < 3; press++) {
				expect(send(field(view), { ...keys, repeat: true }).defaultPrevented).toBe(true);
				await frames();
			}
			expect(isOpen(view)).toBe(true);
			expect(view.emitted("openChange")).toEqual([[true]]);
		},
	);

	it(
		"command-palette/open-from-anywhere: it goes by the physical key on another alphabet, and by the letter on another Latin layout",
		interactive,
		async () => {
			const view = await mount();
			const keys = { metaKey: APPLE, ctrlKey: !APPLE };
			// What the K key types on a Cyrillic keyboard, then the K key of Dvorak, which types a T.
			send(document.body, { ...keys, key: "л", code: "KeyK" });
			await opened(view);
			send(field(view), { ...keys, key: "t", code: "KeyK" });
			await frames();
			expect(isOpen(view)).toBe(true);
			send(field(view), { ...keys, key: "k", code: "KeyV" });
			await closed(view);
			// Browsers fill in a form with a `keydown` that has no key.
			byId(view, "note").dispatchEvent(new Event("keydown", { bubbles: true }));
			await frames();
			expect(isOpen(view)).toBe(false);
		},
	);

	it(
		"command-palette/shortcut-yields: it does nothing when a control has used the key",
		interactive,
		async () => {
			const view = await mount();
			byId(view, "note").addEventListener("keydown", (event) => event.preventDefault());
			byId(view, "note").focus();
			await userEvent.keyboard(SHORTCUT);
			await frames();
			expect(isOpen(view)).toBe(false);
		},
	);

	it(
		"command-palette/shortcut-yields: it does nothing while another modal dialog is open",
		interactive,
		async () => {
			const view = await mount({ scenario: "dialog" });
			byId(view, "opener").focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => isOpen(view, "profile")).toBe(true);
			await userEvent.keyboard(SHORTCUT);
			await frames();
			expect(isOpen(view)).toBe(false);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => isOpen(view, "profile")).toBe(false);
			await userEvent.keyboard(SHORTCUT);
			await opened(view);
		},
	);

	it(
		"command-palette/shortcut-with-modifier: a shortcut with no modifier opens nothing, and says so",
		interactive,
		async () => {
			const warning = /\[ICommandPalette\] ignores the shortcut "k"/;
			allowConsole(warning, "The case gives it a shortcut with no modifier.");
			const view = await mount({ openShortcut: "k" });
			(document.activeElement as HTMLElement | null)?.blur();
			await userEvent.keyboard("k");
			await frames();
			expect(isOpen(view)).toBe(false);
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
		},
	);

	it(
		"command-palette/shortcut-off: an app can change the shortcut, or turn it off",
		interactive,
		async () => {
			const view = await mount({
				openShortcut: "mod+shift+u",
				steps: [{ openShortcut: "" }, { openShortcut: "mod++" }],
			});
			await userEvent.keyboard(SHORTCUT);
			await frames();
			expect(isOpen(view)).toBe(false);
			await userEvent.keyboard(`{${MOD}>}{Shift>}u{/Shift}{/${MOD}}`);
			await opened(view);
			await userEvent.keyboard("{Escape}");
			await closed(view);
			await next(view);
			await userEvent.keyboard(SHORTCUT);
			await userEvent.keyboard(`{${MOD}>}{Shift>}u{/Shift}{/${MOD}}`);
			await frames();
			expect(isOpen(view)).toBe(false);
			await next(view);
			send(document.body, { key: "+", code: "Equal", metaKey: APPLE, ctrlKey: !APPLE });
			await opened(view);
		},
	);

	it(
		"command-palette/ranked: the best match comes first, and brings its group with it",
		interactive,
		async () => {
			const view = await show({
				commands: [
					{ label: "Files", commands: commands("Import list", "Export") },
					{ label: "Ports", commands: commands("Support", "Port scan", "Port") },
				],
			});
			await type(view, "port");
			await expect
				.poll(() => labels(view))
				.toEqual(["Port", "Port scan", "Support", "Import list", "Export"]);
			expect(highlighted(view)).toBe("Port");
		},
	);

	it(
		"command-palette/keywords: other words find a command, and are never shown",
		interactive,
		async () => {
			const view = await show();
			await type(view, "create");
			await expect.poll(() => labels(view)).toEqual(["New project"]);
			expect(dialog(view).textContent).not.toContain("create");
		},
	);

	it(
		"command-palette/forgiving-search: case, accents and a typo in a longer word hide nothing",
		interactive,
		async () => {
			const view = await show({ commands: commands("Résumé upload", "Settings") });
			for (const [typed, label] of [
				["RESUME", "Résumé upload"],
				["setings", "Settings"],
			] as const) {
				field(view).select();
				await type(view, typed);
				await expect.poll(() => labels(view)).toEqual([label]);
			}
		},
	);

	it(
		"command-palette/no-results: it says that nothing matches, in text that isn't an option, and aloud",
		interactive,
		async () => {
			const view = await show();
			await type(view, "zzz");
			await expect.poll(() => options(view)).toEqual([]);
			expect(slot(view, "empty")?.textContent?.trim()).toBe("No commands found");
			expect(list(view).contains(slot(view, "empty"))).toBe(false);
			await expect.poll(announced, { timeout: 3000 }).toEqual(["No commands found"]);
			await userEvent.keyboard("{Enter}");
			await frames();
			expect(isOpen(view)).toBe(true);
		},
	);

	it(
		"command-palette/result-count: the count is said once typing pauses, never on every key",
		interactive,
		async () => {
			const view = await show();
			await type(view, "p");
			await type(view, "r");
			await type(view, "o");
			expect(announced()).toEqual([]);
			await wait(PAST_THE_COUNT_PAUSE);
			await expect.poll(announced).toEqual(["3 commands"]);
			await type(view, "{Home}new ");
			await expect.poll(announced, { timeout: 3000 }).toEqual(["3 commands", "1 command"]);
		},
	);

	it(
		"command-palette/loading: it says that commands are on their way, in the list and aloud, while people type",
		interactive,
		async () => {
			const view = await show({
				filter: false,
				commands: [],
				loading: true,
				steps: [
					{
						commands: commands("Alpha", "Alto"),
						resultsFor: "al",
						loading: false,
					},
				],
			});
			expect(slot(view, "empty")?.textContent?.trim()).toBe("Loading commands");
			await expect.poll(announced, { timeout: 3000 }).toEqual(["Loading commands"]);
			await type(view, "al");
			expect(field(view).value).toBe("al");
			await expect
				.poll(announced, { timeout: 3000 })
				.toEqual(["Loading commands", "Loading commands"]);
			await next(view);
			await expect.poll(() => labels(view)).toEqual(["Alpha", "Alto"]);
			expect(slot(view, "empty")).toBeNull();
			await expect.poll(() => announced().at(-1)).toMatch(/^2 commands/);
			await wait(PAST_THE_COUNT_PAUSE);
			expect(announced().filter((message) => message?.startsWith("2 commands"))).toHaveLength(1);
		},
	);

	it(
		"command-palette/groups: a group's visible heading names it, and loose commands have none",
		interactive,
		async () => {
			const view = await show({
				commands: [...commands("Reload"), { label: "Account", commands: commands("Sign out") }],
			});
			await expect.element(page.getByRole("group", { name: "Account" })).toBeVisible();
			expect(slot(view, "group-label")?.textContent?.trim()).toBe("Account");
			expect(list(view).querySelectorAll('[role="group"]')).toHaveLength(1);
			expect(labels(view)).toEqual(["Reload", "Sign out"]);
		},
	);

	it(
		"command-palette/shown-once: a command in two groups shows once while people type, in the first",
		interactive,
		async () => {
			const view = await show({
				commands: [
					{ label: "Recent", commands: commands("Archive") },
					{ label: "Project", commands: commands("New", "Archive") },
				],
			});
			expect(labels(view)).toEqual(["Archive", "New", "Archive"]);
			await userEvent.keyboard("{ArrowUp}");
			await expect
				.poll(() => options(view).map((element) => element.dataset["active"] === "true"))
				.toEqual([false, false, true]);
			await type(view, "arch");
			await expect.poll(() => labels(view)).toEqual(["Archive"]);
			expect(slot(view, "group-label")?.textContent?.trim()).toBe("Recent");
			await expect.poll(announced, { timeout: 3000 }).toEqual(["1 command"]);
		},
	);

	it(
		"command-palette/shortcut-described: a shortcut describes its command, and isn't in its name",
		interactive,
		async () => {
			const view = await show();
			const element = option(view, "New project");
			const described = document.getElementById(element.getAttribute("aria-describedby")!);
			expect(described?.textContent?.trim()).toBe("⌘N");
			expect(described?.getAttribute("aria-hidden")).toBe("true");
			await expect
				.element(page.getByRole("option", { name: "New project", exact: true }))
				.toBeVisible();
			expect(option(view, "Open settings").hasAttribute("aria-describedby")).toBe(false);
		},
	);

	it(
		"command-palette/icons-hidden: an icon is hidden from assistive technologies, beside the command's own text",
		interactive,
		async () => {
			const view = await show({ scenario: "slots" });
			const icon = option(view, "New project").querySelector('[data-slot="icon"]');
			expect(icon?.getAttribute("aria-hidden")).toBe("true");
			expect(icon?.textContent?.trim()).toBe("n");
			for (const svg of dialog(view).querySelectorAll("svg")) {
				expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
			}
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("New project (now)");
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("Duplicate project (now)");
			expect(labels(view)[0]).toBe("New project");
		},
	);

	it(
		"command-palette/disabled: a disabled command says so, the keys skip it, and nothing runs it",
		interactive,
		async () => {
			const view = await show();
			expect(option(view, "Archive project").getAttribute("aria-disabled")).toBe("true");
			await userEvent.click(option(view, "Archive project"), { force: true });
			await type(view, "archive");
			await expect.poll(() => labels(view)).toEqual(["Archive project"]);
			expect(highlighted(view)).toBeUndefined();
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await frames();
			expect(isOpen(view)).toBe(true);
			expect(runs(view)).toEqual([]);
		},
	);

	it(
		"command-palette/pages: a command opens a page of its own commands, with an empty text field",
		interactive,
		async () => {
			const view = await show();
			await openPage(view);
			expect(labels(view)).toEqual(["Ada Lovelace", "Grace Hopper"]);
			expect(field(view).value).toBe("");
			expect(highlighted(view)).toBeUndefined();
			expect(slot(view, "back")).not.toBeNull();
			await expect.poll(announced).toEqual(["Assign to…. 2 commands"]);
			await view.expectParity("page");
			await type(view, "gra");
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => runs(view)).toEqual(["grace"]);
		},
	);

	it(
		"command-palette/pages: a click opens a page too, a double click runs nothing there, and a page opens another",
		interactive,
		async () => {
			const view = await show({
				commands: [
					{
						value: "move",
						label: "Move to…",
						page: [{ value: "team", label: "Another team…", page: commands("Design", "Sales") }],
					},
				],
			});
			await userEvent.dblClick(option(view, "Move to…"));
			await expect.poll(() => heading(view)).toBe("Move to…");
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await expect.poll(() => heading(view)).toBe("Another team…");
			expect(labels(view)).toEqual(["Design", "Sales"]);
			await userEvent.keyboard("{Backspace}");
			await expect.poll(() => heading(view)).toBe("Move to…");
			await expect.poll(() => highlighted(view)).toBe("Another team…");
			await userEvent.keyboard("{Backspace}");
			await expect.poll(() => heading(view)).toBe("Commands");
			expect(runs(view)).toEqual([]);
		},
	);

	it(
		"command-palette/pages-keep: a page keeps its commands and filters them, whatever the app's results do",
		interactive,
		async () => {
			const assign = (...names: Array<string>): Array<CommandItem> => [
				{
					value: "assign",
					label: "Assign to…",
					page: names.map((label) => ({ value: label, label })),
				},
			];
			const view = await show({
				filter: false,
				resultsFor: "",
				commands: assign("Ada", "Grace"),
				steps: [
					{ commands: assign("Linus"), resultsFor: "else", loading: true },
					{ commands: [], resultsFor: "other", loading: false },
				],
			});
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await expect.poll(() => labels(view)).toEqual(["Ada", "Grace"]);
			await expect.poll(announced).toEqual(["Assign to…. 2 commands"]);
			await next(view);
			await next(view);
			await frames();
			expect(labels(view)).toEqual(["Ada", "Grace"]);
			expect(heading(view)).toBe("Assign to…");
			await wait(PAST_THE_COUNT_PAUSE);
			expect(announced()).toEqual(["Assign to…. 2 commands"]);
			await type(view, "gr");
			await expect.poll(() => labels(view)).toEqual(["Grace"]);
			expect(highlighted(view)).toBe("Grace");
			await expect
				.poll(announced, { timeout: 3000 })
				.toEqual(["Assign to…. 2 commands", "1 command"]);
		},
	);

	it(
		"command-palette/page-announced: a page changes the title, and its name and count are said at once",
		interactive,
		async () => {
			const view = await show();
			await openPage(view);
			await expect.element(page.getByRole("dialog", { name: "Assign to…" })).toBeVisible();
			expect(list(view).getAttribute("aria-label")).toBe("Assign to…");
			await expect.poll(announced, { timeout: 500 }).toEqual(["Assign to…. 2 commands"]);
			await wait(PAST_THE_COUNT_PAUSE);
			expect(announced()).toEqual(["Assign to…. 2 commands"]);
		},
	);

	it(
		"command-palette/go-back: Backspace in empty text and the Back button go back to the command people came from",
		interactive,
		async () => {
			const view = await show();
			await openPage(view);
			await type(view, "ad{Backspace}{Backspace}");
			expect(heading(view)).toBe("Assign to…");
			// Held down to clear the text, it stops there.
			send(field(view), { key: "Backspace", repeat: true });
			await frames();
			expect(heading(view)).toBe("Assign to…");
			await userEvent.keyboard("{Backspace}");
			await expect.poll(() => heading(view)).toBe("Commands");
			await expect.poll(() => highlighted(view)).toBe("Assign to…");
			await expect.poll(() => followed(view)).toBe("Assign to…");
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => heading(view)).toBe("Assign to…");
			await userEvent.click(slot(view, "back")!);
			await expect.poll(() => heading(view)).toBe("Commands");
			await expect.poll(() => slot(view, "back")).toBeNull();
			expect(document.activeElement).toBe(field(view));
			await expect.poll(() => highlighted(view)).toBe("Assign to…");
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => slot(view, "back")).not.toBeNull();
			slot(view, "back")!.focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => heading(view)).toBe("Commands");
			await expect.poll(() => document.activeElement).toBe(field(view));
		},
	);

	it(
		"command-palette/escape: it clears the text, then goes back, then closes, wherever focus is",
		interactive,
		async () => {
			const view = await show();
			await openPage(view);
			await type(view, "ada");
			slot(view, "close")!.focus();
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => field(view).value).toBe("");
			expect(document.activeElement).toBe(field(view));
			expect(heading(view)).toBe("Assign to…");
			// Held down, it's still the first press.
			send(field(view), { key: "Escape", repeat: true });
			await frames();
			expect(heading(view)).toBe("Assign to…");
			slot(view, "back")!.focus();
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => heading(view)).toBe("Commands");
			expect(document.activeElement).toBe(field(view));
			expect(isOpen(view)).toBe(true);
			await userEvent.keyboard("{Escape}");
			await closed(view);
			await expect.poll(() => document.activeElement).toBe(byId(view, "opener"));
			expect(runs(view)).toEqual([]);
		},
	);

	it(
		"command-palette/close-button: a visible button closes it, and the next opening starts afresh",
		interactive,
		async () => {
			const view = await show();
			await openPage(view);
			await type(view, "ada");
			await expect.element(page.getByRole("button", { name: "Close" })).toBeVisible();
			await userEvent.click(slot(view, "close")!);
			await closed(view);
			expect(runs(view)).toEqual([]);
			await open(view);
			expect(heading(view)).toBe("Commands");
			expect(field(view).value).toBe("");
			expect(labels(view)).toHaveLength(6);
		},
	);

	it(
		"command-palette/runs-once: a command runs once for each Enter, click or tap, and again the next time",
		interactive,
		async () => {
			const view = await show();
			await userEvent.keyboard("{ArrowDown}");
			// Twice before the page has drawn it closed.
			send(field(view), { key: "Enter" });
			send(field(view), { key: "Enter" });
			await closed(view);
			await expect.poll(() => runs(view)).toEqual(["new"]);
			await open(view);
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await expect.poll(() => runs(view)).toEqual(["new", "new"]);
			await closed(view);
			await open(view);
			await userEvent.click(option(view, "Open settings"));
			await expect.poll(() => runs(view)).toEqual(["new", "new", "settings"]);
			await closed(view);
			await open(view);
			// Held down since before it opened.
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("New project");
			send(field(view), { key: "Enter", repeat: true });
			await frames();
			expect(isOpen(view)).toBe(true);
			expect(runs(view)).toHaveLength(3);
		},
	);

	it(
		"command-palette/closes-then-runs: it closes and gives focus back, and then the command runs",
		interactive,
		async () => {
			const view = await show();
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await expect.poll(() => view.emitted("run")).toEqual([["new", "opener"]]);
			expect(isOpen(view)).toBe(false);
			expect(view.emitted("openChange")).toEqual([[true], [false]]);
		},
	);

	it(
		"command-palette/closes-then-runs: a command still runs when the page takes the palette away as it closes",
		interactive,
		async () => {
			const view = await show({ leaves: true });
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await expect.poll(() => runs(view)).toEqual(["new"]);
			await expect.poll(() => dialog(view)).toBeNull();
		},
	);

	it(
		"command-palette/held-keys: a key still down as it closes does nothing on the page behind it",
		interactive,
		async () => {
			const view = await show();
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await closed(view);
			await expect.poll(() => document.activeElement).toBe(byId(view, "opener"));
			expect(send(byId(view, "opener"), { key: "Enter", repeat: true }).defaultPrevented).toBe(
				true,
			);
			await frames();
			expect(isOpen(view)).toBe(false);
			// The next press is the page's again.
			await userEvent.keyboard("{Enter}");
			await opened(view);
		},
	);

	it(
		"command-palette/form-safe: inside a form, it submits nothing and adds nothing to its data",
		interactive,
		async () => {
			const view = await show({ scenario: "form" });
			expect(field(view).form).toBeNull();
			await type(view, "zzz");
			await userEvent.keyboard("{Enter}");
			await type(view, "{Escape}");
			await openPage(view);
			await userEvent.click(slot(view, "back")!);
			await expect.poll(() => heading(view)).toBe("Commands");
			expect([...new FormData(byId(view, "order") as HTMLFormElement).entries()]).toEqual([
				["city", "Lyon"],
			]);
			await userEvent.keyboard("{Enter}{ArrowDown}{Enter}");
			await expect.poll(() => runs(view)).toEqual(["ada"]);
			expect(view.emitted("submit") ?? []).toEqual([]);
			expect(view.emitted("textChange") ?? []).toEqual([]);
		},
	);

	it(
		"command-palette/command-data: commands come in as data, with keywords, a shortcut, disabled and a page",
		interactive,
		async () => {
			const view = await show({
				commands: [
					{ value: "print", label: "Print", keywords: ["paper"], shortcut: "⌘P" },
					{ value: "share", label: "Share", disabled: true },
					{ value: "send", label: "Send to…", page: commands("Ada") },
				],
			});
			expect(labels(view)).toEqual(["Print", "Share", "Send to…"]);
			expect(slot(view, "shortcut")?.textContent?.trim()).toBe("⌘P");
			expect(option(view, "Share").getAttribute("aria-disabled")).toBe("true");
			await type(view, "paper");
			await expect.poll(() => labels(view)).toEqual(["Print"]);
		},
	);

	it(
		"command-palette/controllable: open and the text follow the page, and tell it of each change",
		interactive,
		async () => {
			const view = await mount({ steps: [{ open: true }, { text: "sign" }, { open: false }] });
			await next(view);
			await opened(view);
			await type(view, "se");
			await expect.poll(() => view.emitted("textChange")?.at(-1)).toEqual(["se"]);
			await next(view);
			await expect.poll(() => field(view).value).toBe("sign");
			await expect.poll(() => labels(view)).toEqual(["Sign out everywhere", "Assign to…"]);
			await next(view);
			await closed(view);
			await expect.poll(() => view.emitted("textChange")?.at(-1)).toEqual([""]);
		},
	);

	it(
		"command-palette/controllable: with neither bound, it opens and holds the text by itself",
		interactive,
		async () => {
			const view = await mount({ scenario: "unbound" });
			await userEvent.keyboard(SHORTCUT);
			await opened(view);
			await expect.poll(() => document.activeElement).toBe(field(view));
			await type(view, "settings");
			expect(field(view).value).toBe("settings");
			await expect.poll(() => labels(view)).toEqual(["Open settings"]);
			await userEvent.keyboard("{Enter}");
			await closed(view);
			await expect.poll(() => runs(view)).toEqual(["settings"]);
		},
	);

	it(
		"command-palette/run-event: run fires with the value, and never for a command that opens a page",
		interactive,
		async () => {
			const view = await show();
			await openPage(view);
			await frames();
			expect(runs(view)).toEqual([]);
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await expect.poll(() => view.emitted("run")).toEqual([["ada", "opener"]]);
		},
	);

	it(
		"command-palette/filter-off: the first page shows the commands it's given, in their order",
		interactive,
		async () => {
			const view = await show({ filter: false, commands: commands("Zulu", "Alpha", "Mike") });
			await type(view, "alpha");
			await frames();
			expect(labels(view)).toEqual(["Zulu", "Alpha", "Mike"]);
			// With no `resultsFor` it can't tell, so nothing is highlighted until people move.
			expect(highlighted(view)).toBeUndefined();
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => highlighted(view)).toBe("Zulu");
		},
	);

	it(
		"command-palette/translatable: every string it shows or says comes through a prop",
		interactive,
		async () => {
			const german: CommandPaletteCaseProps = {
				title: "Befehle",
				label: "Befehle suchen",
				placeholder: "Befehl eingeben",
				closeLabel: "Schließen",
				backLabel: "Zurück",
				emptyLabel: "Keine Befehle gefunden",
				loadingLabel: "Befehle werden geladen",
				resultLabel: "{count} Befehl",
				resultsLabel: "{count} Befehle",
			};
			const view = await show({ ...german, steps: [{ commands: [], loading: true }] });
			expect(heading(view)).toBe("Befehle");
			expect(field(view).getAttribute("aria-label")).toBe("Befehle suchen");
			expect(field(view).placeholder).toBe("Befehl eingeben");
			await expect.element(page.getByRole("button", { name: "Schließen" })).toBeVisible();
			await openPage(view);
			await expect.element(page.getByRole("button", { name: "Zurück" })).toBeVisible();
			await expect.poll(announced).toEqual(["Assign to…. 2 Befehle"]);
			await type(view, "ada");
			await expect.poll(() => announced().at(-1), { timeout: 3000 }).toBe("1 Befehl");
			await type(view, "zzz");
			await expect.poll(() => slot(view, "empty")?.textContent?.trim()).toBe(german.emptyLabel);
			await userEvent.keyboard("{Escape}{Escape}");
			await expect.poll(() => heading(view)).toBe("Befehle");
			await next(view);
			await expect.poll(() => slot(view, "empty")?.textContent?.trim()).toBe(german.loadingLabel);
		},
	);

	it(
		"command-palette/root-attributes: a class, a style and other attributes go on the dialog",
		interactive,
		async () => {
			const view = await mount({ scenario: "attributes" });
			expect(dialog(view).classList.contains("brand-palette")).toBe(true);
			expect(dialog(view).style.getPropertyValue("--brand")).toBe("1");
			expect(dialog(view).dataset["testid"]).toBe("app-palette");
		},
	);

	it(
		"command-palette/data-attributes: it mirrors its size and the highlight, and marks its parts",
		interactive,
		async () => {
			const view = await show({ size: "lg" });
			expect(dialog(view).dataset["size"]).toBe("lg");
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => list(view).querySelectorAll('[data-active="true"]').length).toBe(1);
			for (const name of [
				"palette",
				"search",
				"control",
				"list",
				"group",
				"group-label",
				"option",
				"option-label",
				"shortcut",
				"close",
			]) {
				expect(slot(view, name), name).not.toBeNull();
			}
		},
	);

	it(
		"command-palette/above-keyboard: it fits in the room an on-screen keyboard leaves, and zooming in changes nothing",
		interactive,
		async () => {
			const view = await show();
			const viewport = window.visualViewport!;
			const room = () => dialog(view).style.getPropertyValue("--command-palette--room");
			expect(room()).toBe(`${Math.round(viewport.height * viewport.scale)}px`);
			const resize = (height: number, scale: number) => {
				Object.defineProperty(viewport, "height", { value: height, configurable: true });
				Object.defineProperty(viewport, "scale", { value: scale, configurable: true });
				viewport.dispatchEvent(new Event("resize"));
			};
			added.push(() => {
				Reflect.deleteProperty(viewport, "height");
				Reflect.deleteProperty(viewport, "scale");
			});
			resize(300, 1);
			expect(room()).toBe("300px");
			await expect.poll(() => dialog(view).getBoundingClientRect().bottom).toBeLessThanOrEqual(300);
			resize(400, 2);
			expect(room()).toBe("800px");
		},
	);

	it(
		"command-palette/dev-warnings: it warns about a value twice in a group or with two names, and not about one in two groups",
		interactive,
		async () => {
			const warning = /\[ICommandPalette\]/;
			allowConsole(warning, "The cases give it values that clash.");
			const warnings = () =>
				capturedConsole()
					.map((entry) => entry.message)
					.filter((message) => warning.test(message));
			const fine = await mount({
				steps: [
					{ commands: commands("Archive", "Archive") },
					{
						commands: [
							{ value: "a", label: "Archive" },
							{ label: "Project", commands: [{ value: "a", label: "Add" }] },
						],
					},
				],
				commands: [
					{ label: "Recent", commands: commands("Archive") },
					{ label: "Project", commands: commands("Archive") },
				],
			});
			await frames();
			expect(warnings()).toEqual([]);
			await next(fine);
			await expect.poll(warnings).toHaveLength(1);
			expect(warnings()[0]).toContain('has "archive" twice in one group');
			await next(fine);
			await expect.poll(warnings).toHaveLength(2);
			expect(warnings()[1]).toContain('has two names for "a", "Archive" and "Add"');
		},
	);

	it(
		"command-palette/dev-warnings: the second palette with the same shortcut says so",
		interactive,
		async () => {
			const warning = /\[ICommandPalette\] opens with "mod\+k", as another palette/;
			allowConsole(warning, "The case renders two palettes with one shortcut.");
			await mount({ scenario: "twins" });
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
		},
	);

	it("lets go of the shortcut and the live region as it leaves the page", interactive, async () => {
		const view = await mount({ steps: [{ gone: true }] });
		// The page's own button uses the region too, once it has had focus.
		byId(view, "opener").focus();
		const users = () =>
			Number(
				document.querySelector("[data-inkline-announcer]")?.getAttribute("data-inkline-announcer"),
			);
		const before = users();
		await open(view);
		await expect.poll(users).toBeGreaterThan(before);
		await next(view);
		await expect.poll(() => dialog(view)).toBeNull();
		await expect.poll(users).toBe(before);
		const keys = { key: "k", code: "KeyK", metaKey: APPLE, ctrlKey: !APPLE };
		expect(send(document.body, keys).defaultPrevented).toBe(false);
	});
});
