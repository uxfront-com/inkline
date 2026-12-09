import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import IInput from "../../../src/components/input/styled/IInput.uf.tsx";

const warning = /\[IInput\] has no accessible name/;

describeTargets("input/input-unlabelled", () => {
	it(
		"input/dev-warnings warns in development when nothing names it",
		{ requires: ["interactivity"] },
		async () => {
			allowConsole(warning, "The case renders an unlabelled input on purpose.");
			const view = await mountScenario(IInput, "default");
			await view.expectParity("default");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toHaveLength(1);
		},
	);
});
