import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import ConfirmDialogPageCase from "./ConfirmDialogPageCase.uf.tsx";

describeTargets("confirm-dialog/confirm-dialog-page", () => {
	it("confirm-dialog/before-script has a form that does it and a link back", async () => {
		const view = await mountScenario(ConfirmDialogPageCase, "default");
		const form = view.container.querySelector("form")!;
		expect(form.method).toBe("post");
		expect(form.querySelector("a[href]")?.textContent?.trim()).toBe("Keep project");
		expect(form.querySelector('button[type="submit"]')?.textContent?.trim()).toBe("Delete project");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});
});
