import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import TextareaControlCase from "./TextareaControlCase.uf.tsx";

describeTargets("textarea/textarea-control-base", () => {
	it("renders a native textarea of 3 rows, marked as the control", async () => {
		const view = await mountScenario(TextareaControlCase, "default");
		await view.expectParity("default");
		const control = view.getByRole("textbox", { name: "Message" });
		expect(control.element().tagName).toBe("TEXTAREA");
		await expect.element(control).toHaveAttribute("rows", "3");
		await expect.element(control).toHaveAttribute("data-slot", "control");
		await expect.element(control).toHaveAttribute("name", "message");
		await expect.element(control).not.toHaveAttribute("aria-describedby");
		await expect.element(control).not.toHaveAttribute("data-max-rows");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("writes the model as people type", { requires: ["interactivity"] }, async () => {
		const view = await mountScenario(TextareaControlCase, "default");
		await view.expectParity("default-2");
		await view.user.fill(view.getByRole("textbox", { name: "Message" }), "Hello");
		await view.expectParity("typed");
		await expect.element(view.getByRole("status")).toHaveTextContent("Hello");
		expect(view.emitted("input").at(-1)).toEqual(["Hello"]);
	});

	it("adds the count's id to its description under the limit, and stays valid", async () => {
		const view = await mountScenario(TextareaControlCase, "under");
		await view.expectParity("under");
		const control = view.getByRole("textbox", { name: "Message" });
		await expect
			.element(control)
			.toHaveAttribute("aria-describedby", "control-hint control-message-count");
		await expect.element(control).not.toHaveAttribute("aria-invalid");
		await expect.element(control).not.toHaveAttribute("maxlength");
	});

	it("is invalid over the limit", async () => {
		const view = await mountScenario(TextareaControlCase, "over");
		await view.expectParity("over");
		await expect
			.element(view.getByRole("textbox", { name: "Message" }))
			.toHaveAttribute("aria-invalid", "true");
	});

	it("never mirrors maxRows on the textarea, even with autoGrow", async () => {
		const view = await mountScenario(TextareaControlCase, "grow");
		await view.expectParity("grow");
		const control = view.getByRole("textbox", { name: "Message" });
		await expect.element(control).not.toHaveAttribute("data-max-rows");
		await expect.element(control).toHaveAttribute("rows", "2");
	});
});
