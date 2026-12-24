import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import SliderFieldCase from "./SliderFieldCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const thumb = (view: View, name: string) =>
	view.getByRole("slider", { name }).element() as HTMLInputElement;
const ENDS = ["Lowest price", "Highest price"];

describeTargets("slider/slider-field", () => {
	it("slider/in-a-field names a range by the Field's label, and gives both thumbs the rest", async () => {
		const view = await mountScenario(SliderFieldCase, "default");
		await view.expectParity("default");
		const group = view.getByRole("group", { name: "Price" });
		expect((group.element() as HTMLElement).dataset["size"]).toBe("lg");
		for (const name of ENDS) {
			const input = group.getByRole("slider", { name }).element();
			expect(input.getAttribute("aria-describedby")).toBe("price-hint price-error");
			expect(input.getAttribute("aria-invalid")).toBe("true");
		}
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("slider/in-a-field names one value by the label, and disables it", async () => {
		const view = await mountScenario(SliderFieldCase, "default");
		expect(thumb(view, "Distance").id).toBe("distance");
		expect(thumb(view, "Distance").disabled).toBe(true);
	});

	it("slider/in-a-field focuses the first thumb from the label", interactive, async () => {
		const view = await mountScenario(SliderFieldCase, "default");
		await view.user.click(view.getByText("Price", { exact: true }));
		await view.expectParity("label");
		expect(document.activeElement).toBe(thumb(view, "Lowest price"));
	});

	it("slider/in-a-field drops the error once it's fixed", interactive, async () => {
		const view = await mountScenario(SliderFieldCase, "default");
		await view.user.click(view.getByRole("button", { name: "Fix it" }));
		await view.expectParity("fixed");
		for (const name of ENDS) {
			await expect
				.poll(() => thumb(view, name).getAttribute("aria-describedby"))
				.toBe("price-hint");
			expect(thumb(view, name).hasAttribute("aria-invalid")).toBe(false);
		}
	});
});
