import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import InputAffixPrefixCase from "./InputAffixPrefixCase.uf.tsx";

describeTargets("input/input-prefix-base", () => {
	it("input/decorative-slots renders its text inline, as the leading part, hidden from assistive technologies", async () => {
		const view = await mountScenario(InputAffixPrefixCase, "default");
		await view.expectParity("default");
		await expect.element(view.locator).toHaveAriaTree("");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const addon = view.getByText("$").element();
		expect(addon.tagName).toBe("SPAN");
		expect(addon.getAttribute("aria-hidden")).toBe("true");
		expect(addon.getAttribute("data-slot")).toBe("leading");
	});
});
