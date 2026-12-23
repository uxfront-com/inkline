import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import ISlider from "../../../src/components/slider/styled/ISlider.uf.tsx";

const warning = /\[ISlider\] has no name/;

describeTargets("slider/slider-unlabelled", () => {
	it(
		"slider/accessible-name and slider/dev-warnings: warns in development when nothing names it",
		{ requires: ["interactivity"] },
		async () => {
			allowConsole(warning, "The case renders an unlabelled slider on purpose.");
			const view = await mountScenario(ISlider, "default");
			await view.expectParity("default");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
		},
	);
});
