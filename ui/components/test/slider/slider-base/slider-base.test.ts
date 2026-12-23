import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import SliderBaseCase from "./SliderBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

describeTargets("slider/slider-base", () => {
	it("slider/root-attributes puts a class and any other attribute on the root", async () => {
		const view = await mountScenario(SliderBaseCase, "default");
		await view.expectParity("default");
		const root = view.getByRole("slider", { name: "Speed" }).element().parentElement!;
		expect(root.className).toBe("mine");
		expect(root.title).toBe("Playback");
		expect(root.dataset["testid"]).toBe("speed");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("slider/root-attributes gives a ref and a listener the root", interactive, async () => {
		const view = await mountScenario(SliderBaseCase, "default");
		await view.user.click(view.getByRole("button", { name: "Read the ref" }));
		await view.expectParity("ref");
		await expect.element(view.getByRole("status")).toHaveTextContent("Playback");
		await view.user.click(view.getByRole("slider", { name: "Speed" }));
		await view.expectParity("clicked");
		await expect.element(view.getByRole("status")).toHaveTextContent("clicked");
	});

	it("slider/translatable takes every string it says from a prop", async () => {
		const view = await mountScenario(SliderBaseCase, "default");
		const range = view.getByRole("group", { name: "Dauer" });
		expect(
			range
				.getByRole("slider")
				.elements()
				.map((input) => input.getAttribute("aria-label")),
		).toEqual(["Kürzeste", "Längste"]);
	});

	it("slider/deterministic-dom renders the same markup twice, with no generated id", async () => {
		const first = await mountScenario(SliderBaseCase, "default");
		const root = (container: HTMLElement) => container.querySelector(".mine")!;
		const markup = root(first.container).outerHTML;
		const second = await mountScenario(SliderBaseCase, "default");
		expect(root(second.container).outerHTML).toBe(markup);
		expect(root(second.container).querySelectorAll("[id]")).toHaveLength(0);
	});

	it("draws the parts a slot gives it, in place of its own", async () => {
		const view = await mountScenario(SliderBaseCase, "default");
		const range = view.getByRole("group", { name: "Dauer" }).element();
		expect(range.querySelectorAll('[data-slot="track"]')).toHaveLength(1);
		expect(range.querySelectorAll('[data-slot="thumb"]')).toHaveLength(0);
		expect(range.textContent?.trim()).toBe("my track");
	});
});
