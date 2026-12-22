import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import ComboboxBaseCase from "./ComboboxBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const inputOf = (view: Page) =>
	view.container.querySelector<HTMLInputElement>('input[role="combobox"]')!;
const rootOf = (view: Page) => inputOf(view).parentElement!;
const selectOf = (view: Page) => rootOf(view).querySelector<HTMLSelectElement>(":scope > select")!;
const panelOf = (view: Page) =>
	rootOf(view).querySelector<HTMLElement>(':scope > [role="listbox"]')!;
const isOpen = (view: Page) => panelOf(view).matches(":popover-open");

describeTargets("combobox/combobox-base", () => {
	it("combobox/deterministic-dom: the headless Combobox renders the text field, the select and the panel, with no class", async () => {
		const view = await mountScenario(ComboboxBaseCase, "default");
		expect(rootOf(view).className).toBe("");
		expect(inputOf(view).id).toBe("country");
		expect(selectOf(view).name).toBe("country");
		expect(panelOf(view).id).toBe("country-panel");
		expect(panelOf(view).getAttribute("popover")).toBe("manual");
	});

	it(
		"renders each scenario the same on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of ["default", "multiple", "slots"] as const) {
				const view = await mountScenario(ComboboxBaseCase, scenario);
				await view.expectParity(scenario);
				expect(isOpen(view)).toBe(false);
				await view.unmount();
			}
		},
	);

	it(
		"combobox/keyboard: the headless Combobox filters, moves and picks with no styles",
		interactive,
		async () => {
			const view = await mountScenario(ComboboxBaseCase, "default");
			await userEvent.click(inputOf(view));
			await userEvent.keyboard("an");
			await expect.poll(() => isOpen(view)).toBe(true);
			await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
			await expect.poll(() => isOpen(view)).toBe(false);
			await expect.poll(() => selectOf(view).value).toBe("de");
			await expect.poll(() => inputOf(view).value).toBe("Germany");
			await expect.poll(() => view.emitted("valueChange")?.at(-1)).toEqual(['"de"']);
		},
	);

	it(
		"combobox/removable-tags: the headless tags are Tags, each with a remove button",
		interactive,
		async () => {
			const view = await mountScenario(ComboboxBaseCase, "multiple");
			const tags = rootOf(view).querySelectorAll('[data-slot="tags"] [data-slot="tag"]');
			expect(tags).toHaveLength(2);
			const remove = tags[1]!.querySelector<HTMLButtonElement>('[data-slot="remove"]')!;
			expect(remove.getAttribute("aria-label")).toBe("Remove Germany");
			await userEvent.click(remove);
			await expect.poll(() => view.emitted("valueChange")?.at(-1)).toEqual(['["fr"]']);
		},
	);

	it(
		"combobox/slots: every slot fills its part, and the check mark and the remove button stay",
		interactive,
		async () => {
			const view = await mountScenario(ComboboxBaseCase, "slots");
			const root = rootOf(view);
			expect(root.querySelector(':scope > [data-slot="leading"] .leading-icon')).not.toBeNull();
			expect(root.querySelector(':scope > button[data-slot="arrow"] .arrow-icon')).not.toBeNull();
			expect(root.querySelector('[data-slot="tag"] .tag-text')!.textContent).toBe("BUG");
			expect(root.querySelector('[data-slot="tag"] [data-slot="remove"]')).not.toBeNull();
			const panel = panelOf(view);
			expect(panel.querySelector('[data-slot="group-label"]')!.textContent).toBe("Kind labels");
			expect(panel.querySelector('[data-slot="separator"] .rule')).not.toBeNull();
			const bug = panel.querySelector('[role="option"]')!;
			expect(bug.textContent).toContain("Bug (picked)");
			expect(bug.querySelector('[data-slot="icon"] .option-icon')).not.toBeNull();
			expect(bug.querySelector('[data-slot="check"]')).not.toBeNull();
		},
	);
});
