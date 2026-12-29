import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import SlowCase from "./SlowCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const $ = (selector: string) => document.querySelector<HTMLInputElement>(selector)!;
const text = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? "";

describeTargets("form/form-slow", () => {
	it("form/stale-check never shows an old answer on a new value", interactive, async () => {
		await mount(SlowCase);
		await userEvent.fill($("#user"), "taken");
		await userEvent.click($("#next"));
		await new Promise((done) => {
			setTimeout(done, 100);
		});
		await userEvent.fill($("#user"), "free");
		await userEvent.click($("#next"));
		await expect.poll(() => text("#answers"), { timeout: 5000 }).toBe("2");
		expect(text("#user-error")).toBe("");
		await userEvent.fill($("#user"), "taken");
		await userEvent.click($("#next"));
		await expect.poll(() => text("#user-error"), { timeout: 5000 }).toBe("This username is taken");
	});

	it("form/moves-focus once loading ends, for a save with no submit", interactive, async () => {
		await mount(SlowCase);
		await userEvent.click($("#save"));
		await expect
			.poll(() => document.activeElement?.getAttribute("data-slot"), { timeout: 5000 })
			.toBe("summary");
	});
});
