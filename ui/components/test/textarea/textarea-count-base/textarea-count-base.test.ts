import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import ITextareaCountBase from "../../../src/components/textarea/headless/ITextareaCountBase.uf.tsx";

const count = () => document.getElementById("bio-count");

describeTargets("textarea/textarea-count-base", () => {
	it("says how many characters are left under the limit", async () => {
		const view = await mountScenario(ITextareaCountBase, "under");
		await view.expectParity("under");
		expect(count()?.textContent).toBe("5 characters left");
		expect(count()?.getAttribute("data-slot")).toBe("count");
		expect(count()?.hasAttribute("data-over-limit")).toBe(false);
	});

	it("says none are left at the limit", async () => {
		const view = await mountScenario(ITextareaCountBase, "at");
		await view.expectParity("at");
		expect(count()?.textContent).toBe("0 characters left");
		expect(count()?.hasAttribute("data-over-limit")).toBe(false);
	});

	it("says how many too many over the limit, in the singular for one, and marks it", async () => {
		const view = await mountScenario(ITextareaCountBase, "over");
		await view.expectParity("over");
		expect(count()?.textContent).toBe("1 character too many");
		expect(count()?.hasAttribute("data-over-limit")).toBe(true);
	});
});
