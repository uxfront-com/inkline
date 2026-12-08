import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import ICheckbox from "../../../src/components/checkbox/styled/ICheckbox.uf.tsx";

const warning = /\[ICheckbox\] has no accessible name/;

describeTargets("checkbox/checkbox-unlabelled", () => {
	it(
		"checkbox/dev-warnings warns in development when nothing names it",
		{ requires: ["interactivity"] },
		async () => {
			allowConsole(warning, "The case renders an unlabelled checkbox on purpose.");
			const view = await mountScenario(ICheckbox, "default");
			await view.expectParity("default");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
		},
	);
});
