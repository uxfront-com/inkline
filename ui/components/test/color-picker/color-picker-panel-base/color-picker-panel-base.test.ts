import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import ColorPickerPanelBaseCase from "./ColorPickerPanelBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const find = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const value = () => find("#value").textContent.trim();
const commits = () => find("#commits").textContent.trim();
/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

describeTargets("color-picker/color-picker-panel-base", () => {
	it("renders the same parts with no class of its own", interactive, async () => {
		for (const scenario of ["default", "alpha"] as const) {
			const view = await mountScenario(ColorPickerPanelBaseCase, scenario);
			await view.expectParity(scenario);
			const styled = [...view.container.querySelectorAll("*")].filter(
				(part) => part.classList.length,
			);
			expect(styled).toEqual([]);
			await view.unmount();
		}
	});

	it(
		"changes its value and commits once for each key, with no field around it",
		interactive,
		async () => {
			await mountScenario(ColorPickerPanelBaseCase, "default");
			await frames();
			find("#color-saturation").focus();
			await userEvent.keyboard("{Home}");
			await expect.poll(value).toBe("#f6f6f6");
			await frames();
			expect(commits()).toBe("#f6f6f6");
			// The saturation is already 0, so nothing changed.
			await userEvent.keyboard("{Home}");
			await frames();
			expect(value()).toBe("#f6f6f6");
			expect(commits()).toBe("#f6f6f6");
		},
	);

	it("commits a swatch once, and never for the same one again", interactive, async () => {
		await mountScenario(ColorPickerPanelBaseCase, "alpha");
		await frames();
		const leaf = find<HTMLButtonElement>('[data-slot="swatch"]');
		leaf.click();
		await expect.poll(value).toBe("#16a34a");
		leaf.click();
		await frames();
		expect(value()).toBe("#16a34a");
		expect(commits()).toBe("#16a34a");
	});
});
