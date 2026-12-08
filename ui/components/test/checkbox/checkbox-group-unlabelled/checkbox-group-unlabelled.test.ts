import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import ICheckboxGroup from "../../../src/components/checkbox/styled/ICheckboxGroup.uf.tsx";

const warning = /\[ICheckboxGroup\] has no accessible name/;

describeTargets("checkbox/checkbox-group-unlabelled", () => {
	it(
		"checkbox-group/dev-warnings warns in development when nothing names it",
		{ requires: ["interactivity"] },
		async () => {
			allowConsole(warning, "The case renders a group with no legend on purpose.");
			const view = await mountScenario(ICheckboxGroup, "default");
			await view.expectParity("default");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
		},
	);
});
