import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import ITextarea from "../../../src/components/textarea/styled/ITextarea.uf.tsx";

const warning = /\[ITextarea\] has no accessible name/;

describeTargets("textarea/textarea-unlabelled", () => {
	it(
		"textarea/dev-warnings warns in development when nothing names it",
		{ requires: ["interactivity"] },
		async () => {
			allowConsole(warning, "The case renders an unlabelled textarea on purpose.");
			const view = await mountScenario(ITextarea, "default");
			await view.expectParity("default");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toHaveLength(1);
		},
	);
});
