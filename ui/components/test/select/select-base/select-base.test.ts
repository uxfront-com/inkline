import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import SelectBaseCase from "./SelectBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const buttonOf = (view: Page) =>
	view.container.querySelector<HTMLButtonElement>('button[role="combobox"]')!;
const rootOf = (view: Page) => buttonOf(view).parentElement!;
const selectOf = (view: Page) => rootOf(view).querySelector<HTMLSelectElement>(":scope > select")!;
const panelOf = (view: Page) =>
	rootOf(view).querySelector<HTMLElement>(':scope > [role="listbox"]')!;
const isOpen = (view: Page) => panelOf(view).matches(":popover-open");
const mounted = (view: Page) =>
	expect.poll(() => buttonOf(view).getAttribute("data-slot")).toBe("control");

describeTargets("select/select-base", () => {
	it("select/no-hydration-mismatch: the headless Select renders both controls and the panel, with no class", async () => {
		const view = await mountScenario(SelectBaseCase, "default");
		const root = rootOf(view);
		expect(root.className).toBe("");
		expect(selectOf(view)).not.toBeNull();
		expect(panelOf(view).getAttribute("popover")).toBe("auto");
		const select = selectOf(view);
		if (select.getAttribute("data-slot") === "control") {
			expect(select.id).toBe("country");
		} else {
			expect(buttonOf(view).id).toBe("country");
		}
	});

	it(
		"renders each scenario the same on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of ["default", "multiple", "slots"] as const) {
				const view =
					scenario === "slots"
						? await mount(SelectBaseCase, { props: { scenario } })
						: await mountScenario(SelectBaseCase, scenario);
				await mounted(view);
				await view.expectParity(scenario);
				await view.unmount();
			}
		},
	);

	it(
		"select/keyboard: the headless Select opens, moves and picks with no styles",
		interactive,
		async () => {
			const view = await mountScenario(SelectBaseCase, "default");
			await mounted(view);
			buttonOf(view).focus();
			await userEvent.keyboard("{ArrowDown}");
			await expect.poll(() => isOpen(view)).toBe(true);
			await userEvent.keyboard("{ArrowDown}{Enter}");
			await expect.poll(() => isOpen(view)).toBe(false);
			expect(selectOf(view).value).toBe("de");
			await expect.poll(() => view.emitted("valueChange")?.at(-1)).toEqual(['"de"']);
		},
	);

	it(
		"select/remove-tag: the headless tags are Tags, each with a remove button",
		interactive,
		async () => {
			const view = await mountScenario(SelectBaseCase, "multiple");
			await mounted(view);
			const tags = rootOf(view).querySelectorAll('[data-slot="tags"] [data-slot="tag"]');
			expect(tags).toHaveLength(2);
			const remove = tags[1]!.querySelector<HTMLButtonElement>('[data-slot="remove"]')!;
			expect(remove.getAttribute("aria-label")).toBe("Remove Germany");
			remove.click();
			await expect.poll(() => view.emitted("valueChange")?.at(-1)).toEqual(['["fr"]']);
		},
	);

	it(
		"select/slots: every slot fills its part, and the check mark and the remove button stay",
		interactive,
		async () => {
			const view = await mount(SelectBaseCase, { props: { scenario: "slots" } });
			await mounted(view);
			const root = rootOf(view);
			expect(root.querySelector(':scope > [data-slot="leading"] .leading-icon')).not.toBeNull();
			expect(buttonOf(view).querySelector(".picked")!.textContent).toBe("1 picked");
			expect(root.querySelector(':scope > [data-slot="arrow"] .arrow-icon')).not.toBeNull();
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
