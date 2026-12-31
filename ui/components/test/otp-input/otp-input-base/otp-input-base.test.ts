import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import { insert, select } from "../edit";
import OtpInputBaseCase from "./OtpInputBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

describeTargets("otp-input/otp-input-base", () => {
	it("renders a root around one native input, with no look of its own", async () => {
		const view = await mountScenario(OtpInputBaseCase, "filled");
		await view.expectParity("filled");
		const control = view.getByRole("textbox", { name: "Door code" });
		await expect.element(control).toHaveValue("12");
		await expect.element(control).toBeRequired();
		await expect.element(control).toHaveAttribute("autocomplete", "off");
		await expect.element(control).toHaveAccessibleDescription("The 4 digits on your booking.");
		expect(control.element().className).toBe("door-control");
		const root = control.element().closest<HTMLElement>("[data-length]")!;
		expect(root.className).toBe("door");
		expect(root.dataset.length).toBe("4");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("cleans what goes in, then completes the code", interactive, async () => {
		const view = await mountScenario(OtpInputBaseCase, "empty");
		await view.expectParity("empty");
		const control = view.getByRole("textbox", { name: "Door code" });
		const input = control.element() as HTMLInputElement;
		select(input, 0);
		insert(input, "12-3");
		// `insert` isn't a step of the view, so nothing has waited for the page to follow it.
		await expect.element(view.getByRole("status"), { timeout: 5000 }).toHaveTextContent("123");
		await view.user.keyboard("4");
		await expect.element(view.getByRole("status")).toHaveTextContent("1234");
		await expect.poll(() => view.emitted("complete")).toEqual([["1234"]]);
		await view.expectParity("complete");
	});

	it("emits focus and blur once each", interactive, async () => {
		const view = await mountScenario(OtpInputBaseCase, "empty");
		await view.expectParity("empty-2");
		await view.user.click(view.getByRole("textbox", { name: "Door code" }));
		await view.user.click(view.getByText("The 4 digits on your booking."));
		await view.expectParity("blurred");
		expect(view.events()).toEqual([["focus"], ["blur"]]);
	});
});
