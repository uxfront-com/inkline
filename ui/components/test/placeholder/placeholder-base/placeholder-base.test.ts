import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import PlaceholderBaseCase from "./PlaceholderBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
// It has no role and no name to find it by, which is the point.
const labels = (view: Page) => [
	...view.container.querySelectorAll<HTMLElement>('[data-slot="label"]'),
];
const placeholder = (view: Page) => labels(view)[0]!.parentElement!;
const words = (view: Page) =>
	labels(view).map((label) => label.textContent?.replaceAll(/\s+/g, " ").trim());

describeTargets("placeholder/placeholder-base", () => {
	it("placeholder/deterministic-dom: renders the same on every target, with no generated ids", async () => {
		for (const scenario of ["label", "bare", "empty", "slot", "root"]) {
			const view = await mountScenario(PlaceholderBaseCase, scenario);
			await view.expectParity(scenario);
			expect(view.container.querySelectorAll("[id]:not(#mine)"), scenario).toHaveLength(0);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("placeholder/label-slot: the label is plain text, or a slot that takes its place", async () => {
		for (const [scenario, text] of [
			["label", ["Hero image"]],
			["bare", [""]],
			["empty", [""]],
			["slot", ["Map, from the brief", "Chart"]],
		] as const) {
			const view = await mountScenario(PlaceholderBaseCase, scenario);
			expect(words(view), scenario).toEqual(text);
			await view.unmount();
		}
	});

	it(
		"placeholder/label-slot: shows a label that changes, comes and goes",
		interactive,
		async () => {
			const view = await mount(PlaceholderBaseCase, { props: { label: "Map" } });
			await view.rerender({ label: "Map of our offices" });
			await view.expectParity("longer");
			expect(words(view)).toEqual(["Map of our offices"]);
			await view.rerender({ label: undefined });
			await view.expectParity("gone");
			expect(words(view)).toEqual([""]);
			await view.rerender({ label: "Chart" });
			await view.expectParity("back");
			expect(words(view)).toEqual(["Chart"]);
		},
	);

	it("placeholder/data-attributes: marks the label, empty or not", async () => {
		for (const scenario of ["label", "bare", "empty"]) {
			const view = await mountScenario(PlaceholderBaseCase, scenario);
			expect(labels(view), scenario).toHaveLength(1);
			expect(labels(view)[0]!.localName).toBe("span");
			await view.unmount();
		}
	});

	it("placeholder/label-is-text, placeholder/quiet: has no role, name, live region or tab stop", async () => {
		for (const scenario of ["label", "bare"]) {
			const view = await mountScenario(PlaceholderBaseCase, scenario);
			const root = placeholder(view);
			expect(root.localName).toBe("div");
			for (const element of [root, labels(view)[0]!]) {
				for (const name of ["role", "aria-label", "aria-live", "tabindex"]) {
					expect(element.hasAttribute(name), `${scenario} ${name}`).toBe(false);
				}
			}
			await view.unmount();
		}
	});

	it("placeholder/pattern-is-css: draws nothing with an element, a text or an inline style", async () => {
		const view = await mountScenario(PlaceholderBaseCase, "bare");
		const root = placeholder(view);
		expect(root.querySelectorAll("*")).toHaveLength(1);
		expect(root.textContent?.trim()).toBe("");
		expect(root.hasAttribute("style")).toBe(false);
	});

	it("placeholder/root-element: puts your attributes on the root, aria-hidden included", async () => {
		const view = await mountScenario(PlaceholderBaseCase, "root");
		const root = placeholder(view);
		expect([root.id, root.className, root.lang, root.getAttribute("aria-hidden")]).toEqual([
			"mine",
			"mine",
			"en",
			"true",
		]);
	});

	it("placeholder/root-element: puts refs and listeners on the root too", interactive, async () => {
		const view = await mount(PlaceholderBaseCase, { props: { scenario: "root" } });
		view.container.querySelector("button")!.click();
		await expect.poll(() => placeholder(view).className).toBe("mine reached");
		labels(view)[0]!.dispatchEvent(new Event("copy", { bubbles: true }));
		await expect.poll(() => view.emitted("copy")).toHaveLength(1);
	});
});
