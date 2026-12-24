import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import SkeletonBaseCase from "./SkeletonBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
// It has no role and no name to find it by, which is the point.
const skeleton = (view: Page) => view.container.querySelector<HTMLElement>("[data-shape]")!;
const lines = (view: Page) => skeleton(view).querySelectorAll('[data-slot="line"]');

describeTargets("skeleton/skeleton-base", () => {
	it("skeleton/deterministic-dom: renders the same on every target, with no generated ids", async () => {
		for (const scenario of [
			"line",
			"lines",
			"circle",
			"block",
			"zero",
			"negative",
			"half",
			"fraction",
			"not-a-number",
			"endless",
			"attributes",
		]) {
			const view = await mountScenario(SkeletonBaseCase, scenario);
			await view.expectParity(scenario);
			expect(skeleton(view).querySelectorAll("[id]")).toHaveLength(0);
			await view.unmount();
		}
	});

	it("skeleton/decorative: hides every shape from assistive technologies, with no role, name or text", async () => {
		for (const scenario of ["lines", "circle", "block"]) {
			const view = await mountScenario(SkeletonBaseCase, scenario);
			const root = skeleton(view);
			expect(root.localName).toBe("span");
			expect(root.getAttribute("aria-hidden")).toBe("true");
			expect(root.hasAttribute("role")).toBe(false);
			expect(root.hasAttribute("aria-label")).toBe(false);
			expect(root.textContent?.trim()).toBe("");
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("skeleton/nothing-interactive: has nothing to focus or press", async () => {
		const view = await mountScenario(SkeletonBaseCase, "lines");
		const elements = [skeleton(view), ...skeleton(view).querySelectorAll<HTMLElement>("*")];
		expect(elements.map((element) => element.localName)).toEqual(["span", "span", "span", "span"]);
		for (const element of elements) {
			expect(element.hasAttribute("tabindex")).toBe(false);
			element.focus();
			expect(document.activeElement).not.toBe(element);
		}
	});

	it("skeleton/lines: rounds down, and draws one line for a count below 1, infinite or not a number", async () => {
		for (const [scenario, drawn] of [
			["line", 1],
			["lines", 3],
			["fraction", 2],
			["half", 1],
			["zero", 1],
			["negative", 1],
			["not-a-number", 1],
			["endless", 1],
		] as const) {
			const view = await mountScenario(SkeletonBaseCase, scenario);
			expect(lines(view), scenario).toHaveLength(drawn);
			await view.unmount();
		}
	});

	it("skeleton/lines: gives a circle and a block none, whatever lines says", async () => {
		for (const scenario of ["circle", "block"]) {
			const view = await mountScenario(SkeletonBaseCase, scenario);
			expect(skeleton(view).childElementCount, scenario).toBe(0);
			await view.unmount();
		}
	});

	it("skeleton/root-attributes: puts the page's id, class and attributes on the root", async () => {
		const view = await mountScenario(SkeletonBaseCase, "attributes");
		expect(skeleton(view).id).toBe("photo");
		expect(skeleton(view).classList.contains("photo")).toBe(true);
		expect(skeleton(view).dataset["page"]).toBe("profile");
	});

	it("skeleton/data-attributes: marks its shape and each of its lines", async () => {
		for (const [scenario, shape, slots] of [
			["line", "text", ["line"]],
			["lines", "text", ["line", "line", "line"]],
			["circle", "circle", []],
			["block", "block", []],
		] as const) {
			const view = await mountScenario(SkeletonBaseCase, scenario);
			expect(skeleton(view).dataset["shape"]).toBe(shape);
			const parts = [...skeleton(view).children].map((part) => part.getAttribute("data-slot"));
			expect(parts).toEqual(slots);
			await view.unmount();
		}
	});

	it(
		"skeleton/stateless: shows the props it's given last, and announces nothing",
		interactive,
		async () => {
			const view = await mount(SkeletonBaseCase, { props: { shape: "text", lines: 3 } });
			expect(lines(view)).toHaveLength(3);
			await view.rerender({ shape: "text", lines: 2 });
			await view.expectParity("fewer-lines");
			expect(lines(view)).toHaveLength(2);
			await view.rerender({ shape: "circle", lines: 2 });
			await view.expectParity("becomes-circle");
			expect(lines(view)).toHaveLength(0);
			expect(skeleton(view).dataset["shape"]).toBe("circle");
			expect(document.querySelector("[aria-live], [role='status'], [role='alert']")).toBeNull();
		},
	);
});
