import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import IOtpInput from "../../../src/components/otp-input/styled/IOtpInput.uf.tsx";

const warning = /\[IOtpInput\] has no accessible name/;

describeTargets("otp-input/otp-input-unlabelled", () => {
	it(
		"otp-input/dev-warnings warns in development when nothing names it",
		{ requires: ["interactivity"] },
		async () => {
			allowConsole(warning, "The case renders an unlabelled OTP Input on purpose.");
			const view = await mountScenario(IOtpInput, "default");
			await view.expectParity("default");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toHaveLength(1);
		},
	);
});
