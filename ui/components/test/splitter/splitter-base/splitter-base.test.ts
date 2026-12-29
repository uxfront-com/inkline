import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { hasButtons, inputOf, part, rootOf, said, seen, share, widen } from "../page";
import SplitterBaseCase from "./SplitterBaseCase.uf.tsx";

import "./splitter-base.css";

const interactive = { requires: ["interactivity"] } as const;
const SCENARIOS = ["default", "saved", "folded", "vertical", "custom"] as const;

describeTargets("splitter/splitter-base", () => {
	it("splitter/deterministic-dom: renders the same on every target", interactive, async () => {
		for (const scenario of SCENARIOS) {
			const view = await mountScenario(SplitterBaseCase, scenario);
			await expect.poll(() => inputOf(rootOf(view))).not.toBeNull();
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("splitter/before-script: shows both panels at their size, on Astro too", async () => {
		const view = await mountScenario(SplitterBaseCase, "saved");
		widen(view, 612);
		const root = rootOf(view);
		expect([share(root), seen(root)]).toEqual([35, 35]);
		expect(part(root, "start").textContent).toContain("Menu");
		expect(part(root, "end").textContent).toContain("Text");
		expect(part(root, "handle").querySelector("button, [tabindex]")).toBeNull();
	});

	it("splitter/first-paint: keeps the size it starts at", interactive, async () => {
		const view = await mountScenario(SplitterBaseCase, "saved");
		widen(view, 612);
		const root = rootOf(view);
		await expect.poll(() => inputOf(root)).not.toBeNull();
		expect([share(root), seen(root), said(root)]).toEqual([35, 35, "35%"]);
	});

	it("splitter/two-variables: has the two sizes on its root, and folds by an attribute", async () => {
		const view = await mountScenario(SplitterBaseCase, "folded");
		const root = rootOf(view);
		expect(root.style.getPropertyValue("--splitter--start").trim()).toBe("35");
		expect(root.style.getPropertyValue("--splitter--end").trim()).toBe("65");
		expect(root.style).toHaveLength(2);
		expect(root.dataset.folded).toBe("start");
		expect(getComputedStyle(part(root, "start")).display).toBe("none");
		await view.unmount();
		const other = await mountScenario(SplitterBaseCase, "default");
		expect(rootOf(other).hasAttribute("data-folded")).toBe(false);
	});

	it("splitter/root-attributes: takes the page's class and attributes on the root", async () => {
		const view = await mountScenario(SplitterBaseCase, "custom");
		const root = rootOf(view);
		expect([...root.classList].sort()).toEqual(["page", "splitter"]);
		expect([root.id, root.dataset.page]).toEqual(["files", "flat"]);
		expect(root.getAttribute("aria-describedby")).toBe("hint");
		expect(share(root)).toBe(50);
	});

	it("splitter/language: says the page's own words", interactive, async () => {
		const view = await mountScenario(SplitterBaseCase, "custom");
		const root = rootOf(view);
		await expect.poll(() => inputOf(root)).not.toBeNull();
		expect(said(root)).toBe("50\u00a0% breit");
		part(root, "handle").click();
		await expect.poll(() => hasButtons(root)).toBe(true);
		expect(part(root, "decrease").getAttribute("aria-label")).toBe("Breite der Liste verkleinern");
		expect(part(root, "increase").getAttribute("aria-label")).toBe("Breite der Liste vergrößern");
	});

	it("splitter/way-back: comes back at its size without the recipe too", interactive, async () => {
		const view = await mount(SplitterBaseCase, {
			props: { value: 35, folded: true, foldable: "start" },
		});
		const root = rootOf(view);
		await expect.poll(() => inputOf(root)).not.toBeNull();
		expect(said(root)).toBe("Folded");
		inputOf(root).focus();
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => said(root)).toBe("35%");
		expect(root.hasAttribute("data-folded")).toBe(false);
	});
});
