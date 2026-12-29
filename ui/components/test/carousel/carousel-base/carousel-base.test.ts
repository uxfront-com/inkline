import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { afterEach, beforeEach, expect } from "vitest";

import CarouselBaseCase from "./CarouselBaseCase.uf.tsx";

import "./scroll.css";

const interactive = { requires: ["interactivity"] } as const;
const SCENARIOS = ["default", "large", "bare", "custom"] as const;

describeTargets("carousel/carousel-base", () => {
	let part: (name: string) => HTMLElement | null = () => null;
	let root: () => HTMLElement = () => document.body;
	beforeEach(() => {
		root = () => document.querySelector<HTMLElement>('[role="group"]')!;
		part = (name) => root().querySelector<HTMLElement>(`[data-slot="${name}"]`);
	});
	afterEach(() => {
		document.querySelector("[data-inkline-announcer]")?.replaceChildren();
	});

	it("carousel/deterministic-dom: renders the same on every target", interactive, async () => {
		for (const scenario of SCENARIOS) {
			const view = await mountScenario(CarouselBaseCase, scenario);
			await expect.poll(() => part("controls")).not.toBeNull();
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("carousel/before-script: has every slide in a list that takes focus, on Astro too", async () => {
		await mountScenario(CarouselBaseCase, "default");
		expect(part("list")!.getAttribute("tabindex")).toBe("0");
		expect(part("list")!.children).toHaveLength(3);
	});

	it("carousel/group-name and carousel/list-semantics: is a named group with a named list", async () => {
		const view = await mountScenario(CarouselBaseCase, "default");
		expect(root().getAttribute("aria-labelledby")).toBe("flat");
		expect(part("list")!.localName).toBe("ul");
		expect(part("list")!.getAttribute("role")).toBe("list");
		expect(part("list")!.getAttribute("aria-label")).toBe("Slides");
		expect([...part("list")!.children].map((slide) => slide.localName)).toEqual(["li", "li", "li"]);
		await view.unmount();
		await mountScenario(CarouselBaseCase, "bare");
		expect(root().getAttribute("aria-label")).toBe("Photos of the flat");
		expect(part("heading")).toBeNull();
	});

	it("carousel/no-roledescription and carousel/all-exposed: hides no slide and renames no role", async () => {
		await mountScenario(CarouselBaseCase, "default");
		expect(root().querySelector("[aria-roledescription]")).toBeNull();
		expect(root().hasAttribute("aria-roledescription")).toBe(false);
		expect(part("list")!.querySelector("[hidden], [inert], [aria-hidden], [tabindex]")).toBeNull();
	});

	it(
		"carousel/button-names and carousel/controls-first: has two native buttons before the slides",
		interactive,
		async () => {
			await mountScenario(CarouselBaseCase, "default");
			await expect.poll(() => part("controls")).not.toBeNull();
			expect(
				[...root().querySelectorAll("[data-slot]")].map((element) =>
					element.getAttribute("data-slot"),
				),
			).toEqual([
				"header",
				"heading",
				"controls",
				"count",
				"previous",
				"next",
				"list",
				"slide",
				"slide",
				"slide",
			]);
			for (const [name, label] of [
				["previous", "Previous"],
				["next", "Next"],
			] as const) {
				expect(part(name)!.localName).toBe("button");
				expect(part(name)!.getAttribute("type")).toBe("button");
				expect(part(name)!.getAttribute("aria-label")).toBe(label);
			}
		},
	);

	it("carousel/data-attributes: says its size on the root, md by default", async () => {
		const view = await mountScenario(CarouselBaseCase, "default");
		expect(root().dataset.size).toBe("md");
		await view.unmount();
		await mount(CarouselBaseCase, { props: { size: "lg" } });
		expect(root().dataset.size).toBe("lg");
	});

	it("carousel/root-attributes: takes the page's class and attributes on the root", async () => {
		await mountScenario(CarouselBaseCase, "custom");
		expect([root().className, root().id, root().dataset.page]).toEqual(["page", "photos", "flat"]);
		expect(root().getAttribute("aria-describedby")).toBe("hint");
	});

	it("carousel/any-content: takes other icons for the buttons", interactive, async () => {
		await mountScenario(CarouselBaseCase, "custom");
		await expect.poll(() => part("previous")?.textContent).toBe("P");
		expect(part("next")!.textContent).toBe("N");
		expect(part("next")!.querySelector("svg")).toBeNull();
		expect(part("slide")!.querySelector("p")!.textContent).toBe("Kitchen");
	});
});
