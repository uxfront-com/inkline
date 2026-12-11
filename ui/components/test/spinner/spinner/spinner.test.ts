import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import SpinnerCase from "./SpinnerCase.uf.tsx";

describeTargets("spinner/spinner", () => {
	it("spinner/root-element puts the recipe's classes and its parent's on the <svg>", async () => {
		const view = await mountScenario(SpinnerCase, "default");
		await view.expectParity("default");
		await expect.element(view.locator).toHaveAriaTree(`
      - status: Saving draft
    `);
		await expect.element(view.locator).toHaveNoAxeViolations();
		const spinner = view.container.querySelector('[data-slot="spinner"]');
		expect(spinner?.localName).toBe("svg");
		expect(spinner?.getAttribute("aria-hidden")).toBe("true");
		expect(spinner?.classList.contains("spinner")).toBe(true);
		expect(spinner?.classList.contains("custom")).toBe(true);
		expect(spinner?.classList.length).toBeGreaterThan(2);
	});

	it("spinner/em-sized, current-color and reduced-motion hold with the theme's stylesheet, and a loading Button centers it", async () => {
		const view = await mountScenario(SpinnerCase, "default");
		await view.expectParity("default-2");
		const button = await mountScenario(SpinnerCase, "button");
		await button.expectParity("button");
		// The test page loads no styles, so this test brings in the stylesheet, and a class that sets
		// `--spinner--size`, and takes them out again after. Both are added once every view has
		// settled: the spinner's pulse never ends, and a settle waits for every animation to.
		await import("virtual:styleframe.css");
		const sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
		expect(sheet).not.toBeNull();
		const sized = document.createElement("style");
		sized.textContent = ".sized { --spinner--size: 40px; }";
		document.head.append(sized);
		try {
			const [spinner, other] = view.container.querySelectorAll("svg");
			// spinner/em-sized: as wide and tall as the text around it, unless a class sets the size.
			expect(getComputedStyle(spinner!).width).toBe("20px");
			expect(getComputedStyle(spinner!).height).toBe("20px");
			expect(getComputedStyle(other!).width).toBe("40px");
			expect(getComputedStyle(other!).height).toBe("40px");
			// spinner/current-color: the indicator takes the text's color.
			const indicator = spinner!.querySelector('[data-slot="indicator"]')!;
			expect(getComputedStyle(indicator).stroke).toBe("rgb(180, 30, 60)");
			// spinner/reduced-motion: the test browser prefers reduced motion, so it pulses.
			expect(matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true);
			expect(getComputedStyle(spinner!).animationName).toBe("spinner-pulse");

			// In a loading Button, the content is hidden and the spinner is centered over it. Nothing
			// between the button and the spinner hides it, whatever element a target puts there.
			const save = button.getByRole("button", { name: "Save" }).element();
			const label = save.querySelector('[data-slot="label"]')!;
			expect(getComputedStyle(label).opacity).toBe("0");
			const loading = save.querySelector('[data-slot="spinner"]')!;
			expect(loading.classList.contains("spinner")).toBe(true);
			expect(getComputedStyle(loading).position).toBe("absolute");
			for (let node: Element | null = loading; node && node !== save; node = node.parentElement) {
				expect(getComputedStyle(node).opacity).toBe("1");
			}
		} finally {
			sized.remove();
			sheet?.remove();
		}
	});
});
