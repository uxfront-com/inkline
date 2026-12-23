import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import SliderGapsCase from "./SliderGapsCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const thumb = (view: View, name: string) =>
	view.getByRole("slider", { name }).element() as HTMLInputElement;
const ends = (view: View, name: string) =>
	`${thumb(view, `${name} start`).value} to ${thumb(view, `${name} end`).value}`;

describeTargets("slider/slider-gaps", () => {
	it("slider/thumbs-stay-in-order keeps the gap in the values it's given", async () => {
		const view = await mountScenario(SliderGapsCase, "default");
		await view.expectParity("default");
		expect(ends(view, "Close")).toBe("50 to 60");
		expect(ends(view, "Top")).toBe("90 to 100");
	});

	it("slider/thumbs-stay-in-order rounds a gap between two steps up", interactive, async () => {
		const view = await mountScenario(SliderGapsCase, "default");
		thumb(view, "Uneven start").focus();
		await view.user.keyboard("{End}");
		await view.expectParity("uneven-end");
		await expect.poll(() => ends(view, "Uneven")).toBe("60 to 80");
		thumb(view, "Uneven end").focus();
		await view.user.keyboard("{Home}");
		await view.expectParity("uneven-home");
		await expect.poll(() => ends(view, "Uneven")).toBe("60 to 80");
	});

	it("slider/thumbs-stay-in-order holds when the parent moves one end", interactive, async () => {
		const view = await mountScenario(SliderGapsCase, "default");
		await view.user.click(view.getByRole("button", { name: "Parent" }));
		await view.expectParity("parent");
		await expect.poll(() => ends(view, "Close")).toBe("70 to 80");
		// The page's own values wait until people move a thumb, which writes both ends.
		await expect.element(view.getByRole("status")).toHaveTextContent("70 to 55");
		thumb(view, "Close start").focus();
		await view.user.keyboard("{ArrowLeft}");
		await view.expectParity("parent-left");
		await expect.element(view.getByRole("status")).toHaveTextContent("69 to 80");
	});

	it("slider/settles moves a value off the scale to the nearest allowed one", async () => {
		const view = await mountScenario(SliderGapsCase, "default");
		expect(thumb(view, "Above").value).toBe("100");
		expect(thumb(view, "Above").getAttribute("aria-valuetext")).toBe("100");
		expect(thumb(view, "Between").value).toBe("15");
		expect(thumb(view, "Negative").value).toBe("-20");
	});
});
