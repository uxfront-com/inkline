import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { narrow } from "../narrow";
import TableBaseCase from "./TableBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

describeTargets("table/table-base", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["empty", "custom"]) {
			const view = await mountScenario(TableBaseCase, scenario);
			await narrow(view);
			await view.expectParity(scenario);
			await expect(view.container).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	// No attribute makes a checkbox mixed, so Astro, which runs no script, shows an unchecked one.
	it("renders the same with only some rows selected", interactive, async () => {
		const view = await mountScenario(TableBaseCase, "default");
		await narrow(view);
		await view.expectParity("default");
		await expect(view.container).toHaveNoAxeViolations();
	});

	it("has no class of its own, and native checkboxes", async () => {
		const view = await mountScenario(TableBaseCase, "default");
		expect(view.container.querySelector("[class*='table']")).toBeNull();
		expect(view.container.querySelectorAll('input[type="checkbox"]')).toHaveLength(3);
	});

	it("table/custom-cells: the check slot says which row, and whether it's selected", async () => {
		const view = await mountScenario(TableBaseCase, "custom");
		const checks = [...view.container.querySelectorAll('[data-slot="check"] b')];
		expect(checks.map((check) => check.textContent)).toEqual([
			"all: Select all rows, some",
			"grace: Select Grace Hopper, off",
			"ada: Select Ada Lovelace, on",
		]);
	});

	it(
		"table/sort-order and table/selection-kept: sorts and selects with no style",
		interactive,
		async () => {
			const view = await mountScenario(TableBaseCase, "default");
			const names = () =>
				[...view.container.querySelectorAll('[data-slot="name"]')].map((name) => name.textContent);
			const said = () => view.container.querySelector("output")!.textContent.split(" ").sort();
			(view.getByRole("button", { name: "Name" }).element() as HTMLElement).focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(names).toEqual(["Ada Lovelace", "Grace Hopper"]);
			(view.getByRole("checkbox", { name: "Select all rows" }).element() as HTMLElement).focus();
			await userEvent.keyboard(" ");
			await expect.poll(said).toEqual(["ada", "elsewhere", "grace"]);
			(
				view.getByRole("checkbox", { name: "Select Ada Lovelace" }).element() as HTMLElement
			).focus();
			await userEvent.keyboard(" ");
			await expect.poll(said).toEqual(["elsewhere", "grace"]);
		},
	);
});
