import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import ToggleGroupBaseCase from "./ToggleGroupBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const radio = (view: View, value: string) =>
	view.container.querySelector<HTMLInputElement>(`input[value="${value}"]`)!;
const press = (view: View, name: string) => userEvent.click(view.getByRole("button", { name }));

/** Two frames and a task, enough for anything that was going to happen to have happened. */
const settled = () =>
	new Promise((resolve) =>
		requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve))),
	);

describeTargets("toggle-group/toggle-group-base", () => {
	it("renders the parts with no class, and names items from a slot or a label", async () => {
		const view = await mountScenario(ToggleGroupBaseCase, "default");
		expect(view.container.querySelector("[class]:not([class=''])")).toBeNull();
		await expect.element(view.getByRole("radiogroup", { name: "View" })).toBeInTheDocument();
		await expect.element(view.getByRole("group", { name: "Text style" })).toBeInTheDocument();
		await expect.element(view.getByRole("radio", { name: "List" })).toBeChecked();
		await expect.element(view.getByRole("radio", { name: "Board" })).toBeDisabled();
		await expect
			.element(view.getByRole("button", { name: "Bold" }))
			.toHaveAttribute("aria-pressed", "true");
		await expect
			.element(view.getByRole("button", { name: "Italic" }))
			.toHaveAttribute("aria-pressed", "false");
	});

	it("gives each radio and button the value its parent keeps", interactive, async () => {
		const view = await mountScenario(ToggleGroupBaseCase, "default");
		await userEvent.click(radio(view, "map"));
		await expect.poll(() => view.emitted("view")).toEqual([["map"]]);
		await press(view, "Italic");
		await press(view, "Bold");
		await expect.poll(() => view.emitted("format")).toEqual([[["bold", "italic"]], [["italic"]]]);
		await view.expectParity("picked");
	});

	it("toggle-group/form-reset: says so once for each reset of its form", interactive, async () => {
		const view = await mountScenario(ToggleGroupBaseCase, "default");
		await userEvent.click(radio(view, "map"));
		await expect.poll(() => view.emitted("view")).toEqual([["map"]]);
		await press(view, "Reset");
		await expect.poll(() => view.emitted("reset")).toHaveLength(1);
		await settled();
		expect(radio(view, "list").checked).toBe(true);
		expect(view.emitted("view")).toEqual([["map"], ["list"]]);
		expect(view.emitted("reset")).toHaveLength(1);
		const sent = () => [...new FormData(view.container.querySelector("form")!)];
		expect(sent()).toEqual([["view", "list"]]);

		await userEvent.click(radio(view, "map"));
		await expect.poll(sent).toEqual([["view", "map"]]);
		await press(view, "Reset");
		await expect.poll(() => view.emitted("reset")).toHaveLength(2);
		await settled();
		expect(sent()).toEqual([["view", "list"]]);
		expect(view.emitted("view")).toEqual([["map"], ["list"], ["map"], ["list"]]);
		expect(view.emitted("reset")).toHaveLength(2);
	});
});
