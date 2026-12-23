import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import ISlider from "../../../src/components/slider/styled/ISlider.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

describeTargets("slider/slider-warnings", () => {
	for (const [scenario, warning] of [
		["nameless-range", /\[ISlider\] has no name/],
		["bounds", /\[ISlider\] has a max of 10, which isn't above its min of 10/],
		["step", /\[ISlider\] has a step of 0, so it uses 1/],
		["gap", /\[ISlider\] has a minGap of 500, wider than its scale/],
	] as const) {
		it(`slider/dev-warnings warns once in development (${scenario})`, interactive, async () => {
			allowConsole(warning, "The case sets a slider up wrong on purpose.");
			const view = await mountScenario(ISlider, scenario);
			await view.expectParity(scenario);
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
		});
	}

	it("slider/thumbs-stay-in-order puts the thumbs at the ends for a gap wider than the scale", async () => {
		allowConsole(/minGap of 500/, "The case sets a slider up wrong on purpose.");
		const view = await mountScenario(ISlider, "gap");
		const values = [...view.container.querySelectorAll("input")].map((input) => input.value);
		expect(values).toEqual(["0", "100"]);
	});
});
