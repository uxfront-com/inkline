import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import InputAffixSuffixCase from "./InputAffixSuffixCase.uf.tsx";

describeTargets("input/input-suffix-base", () => {
	it("input/decorative-slots renders its text inline, as the trailing part, hidden from assistive technologies", async () => {
		const view = await mountScenario(InputAffixSuffixCase, "default");
		await view.expectParity("default");
		await expect.element(view.locator).toHaveAriaTree("");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const addon = view.getByText("USD").element();
		expect(addon.tagName).toBe("SPAN");
		expect(addon.getAttribute("aria-hidden")).toBe("true");
		expect(addon.getAttribute("data-slot")).toBe("trailing");
	});
});
