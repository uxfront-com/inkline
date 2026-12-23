import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import CommandPaletteBaseCase from "./CommandPaletteBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

afterEach(() => {
	// A message stays in the page's live region for 5 seconds, and would show in the next snapshot.
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

type Page = Pick<View, "container">;
const dialog = (view: Page) => view.container.querySelector("dialog")!;
const opener = (view: Page) => view.container.querySelector<HTMLElement>("button#opener")!;
const field = (view: Page) => dialog(view).querySelector<HTMLInputElement>('[role="combobox"]')!;
const labels = (view: Page) =>
	[...dialog(view).querySelectorAll('[data-slot="option-label"]')].map((element) =>
		element.textContent?.trim(),
	);
const slot = (view: Page, name: string) =>
	dialog(view).querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const heading = (view: Page) => dialog(view).querySelector("h2")?.textContent?.trim();

async function open(view: Page) {
	opener(view).focus();
	await userEvent.keyboard("{Enter}");
	await expect.poll(() => dialog(view).matches(":modal")).toBe(true);
	await expect.poll(() => document.activeElement).toBe(field(view));
}

describeTargets("command-palette/command-palette-base", () => {
	it("command-palette/deterministic-dom: renders its own markup, with no class of ours", async () => {
		const view = await mountScenario(CommandPaletteBaseCase, "default");
		await view.expectParity("default");
		expect(dialog(view).hasAttribute("class")).toBe(false);
		expect(labels(view)).toEqual(["Reload", "New project", "Assign to…"]);
		// No icon slot, so no holder for one.
		expect(dialog(view).querySelector('[data-slot="icon"]')).toBeNull();
	});

	it("renders every slot the page fills", async () => {
		const view = await mountScenario(CommandPaletteBaseCase, "slots");
		await view.expectParity("slots");
		expect(slot(view, "icon").getAttribute("aria-hidden")).toBe("true");
		expect(slot(view, "icon").textContent?.trim()).toBe("r");
		expect(slot(view, "close").textContent?.trim()).toBe("Done");
	});

	it(
		"command-palette/keyboard: finds, moves to and runs a command, with no style",
		interactive,
		async () => {
			const view = await mountScenario(CommandPaletteBaseCase, "default");
			await open(view);
			await userEvent.keyboard("pro{Enter}");
			await expect.poll(() => view.emitted("run")).toEqual([["new"]]);
			expect(document.activeElement).toBe(opener(view));
		},
	);

	it(
		"command-palette/data-attributes: tells the command slot which command is highlighted",
		interactive,
		async () => {
			const view = await mountScenario(CommandPaletteBaseCase, "slots");
			await open(view);
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => labels(view)).toEqual(["Reload (now)", "New project", "Assign to…"]);
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => labels(view)).toEqual(["Reload", "New project (now)", "Assign to…"]);
		},
	);

	it(
		"command-palette/go-back and command-palette/close-button: a press on the page's own buttons works",
		interactive,
		async () => {
			const view = await mountScenario(CommandPaletteBaseCase, "slots");
			await open(view);
			await userEvent.keyboard("{ArrowUp}{Enter}");
			await expect.poll(() => heading(view)).toBe("Assign to…");
			await expect.poll(() => slot(view, "back")?.textContent?.trim()).toBe("All commands");
			await userEvent.click(slot(view, "back"));
			await expect.poll(() => heading(view)).toBe("Commands");
			expect(document.activeElement).toBe(field(view));
			await userEvent.click(slot(view, "close"));
			await expect.poll(() => dialog(view).open).toBe(false);
			expect(view.emitted("run") ?? []).toEqual([]);
		},
	);
});
