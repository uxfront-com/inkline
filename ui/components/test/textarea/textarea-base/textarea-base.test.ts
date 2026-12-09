import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import TextareaBaseCase from "./TextareaBaseCase.uf.tsx";

describeTargets("textarea/textarea-base", () => {
	it("renders a <div> around its slot, with the attributes it's given", async () => {
		const view = await mountScenario(TextareaBaseCase, "default");
		await view.expectParity("default");
		const control = view.getByRole("textbox", { name: "Message" }).element();
		const root = control.closest("[data-size]");
		expect(root?.localName).toBe("div");
		expect(root?.getAttribute("data-size")).toBe("md");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});
});
