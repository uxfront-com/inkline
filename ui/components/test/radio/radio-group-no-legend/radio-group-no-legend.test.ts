import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import IRadioGroup from "../../../src/components/radio/styled/IRadioGroup.uf.tsx";

const warning = /\[IRadioGroup\] has no legend/;

describeTargets("radio/radio-group-no-legend", () => {
	it(
		"radio-group/dev-warnings warns in development when the group has no legend",
		{ requires: ["interactivity"] },
		async () => {
			allowConsole(warning, "The case renders a group with an empty legend on purpose.");
			const view = await mountScenario(IRadioGroup, "default");
			await view.expectParity("default");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
		},
	);
});
