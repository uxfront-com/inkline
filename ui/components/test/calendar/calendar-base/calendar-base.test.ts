import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import CalendarBaseCase from "./CalendarBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

describeTargets("calendar/calendar-base", () => {
	it("renders the same parts with no class of its own", interactive, async () => {
		for (const scenario of ["default", "large"] as const) {
			const view = await mountScenario(CalendarBaseCase, scenario);
			await view.expectParity(scenario);
			expect(view.container.querySelectorAll("[class]")).toHaveLength(0);
			await view.unmount();
		}
	});

	it("picks a day with the keys, with no style on the page", interactive, async () => {
		const view = await mountScenario(CalendarBaseCase, "default");
		const day = (date: string) =>
			view.container.querySelector<HTMLElement>(`[data-date="${date}"]`)!;
		day("2026-12-23").focus();
		await userEvent.keyboard("{ArrowUp}");
		await expect.poll(() => document.activeElement === day("2026-12-16")).toBe(true);
		await userEvent.keyboard("{Enter}");
		await expect
			.poll(() => day("2026-12-16").parentElement?.getAttribute("aria-selected"))
			.toBe("true");
	});
});
