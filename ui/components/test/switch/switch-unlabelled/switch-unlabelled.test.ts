import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import ISwitch from "../../../src/components/switch/styled/ISwitch.uf.tsx";

const warning = /\[ISwitch\] has no accessible name/;

describeTargets("switch/switch-unlabelled", () => {
	it(
		"switch/dev-warnings warns in development when nothing names it",
		{ requires: ["interactivity"] },
		async () => {
			allowConsole(warning, "The case renders an unlabelled switch on purpose.");
			const view = await mountScenario(ISwitch, "default");
			await view.expectParity("default");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
		},
	);
});
