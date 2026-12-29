import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";

import { act, barOf, focusOn, press, ready, tabBack, useToolbarPage } from "../page";
import ToolbarClosedPanelCase from "./ToolbarClosedPanelCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
/** Longer than the Accordion takes to close. */
const CLOSED = 600;
const wait = () => new Promise((resolve) => setTimeout(resolve, CLOSED));

useToolbarPage();

describeTargets("toolbar/toolbar-closed-panel", () => {
	for (const scenario of ["tabs", "accordion"] as const) {
		for (const turnsOff of [false, true]) {
			it(
				`toolbar/one-tab-stop: Tab still reaches the bar in ${scenario}${turnsOff ? ", once its last tool turned off while it was closed" : ""}`,
				interactive,
				async () => {
					const view = await mount(ToolbarClosedPanelCase, { props: { scenario } });
					await ready(view);
					[...barOf(view).querySelectorAll("button")][0]!.focus();
					expect(await press("ArrowRight")).toBe("Delete");
					focusOn(view, "after");
					act(view, "toggle");
					await wait();
					if (turnsOff) {
						act(view, "off");
						await wait();
					}
					act(view, "toggle");
					await wait();
					focusOn(view, "after");
					expect(barOf(view).checkVisibility({ visibilityProperty: true })).toBe(true);
					expect(await tabBack()).toBe(turnsOff ? "Copy" : "Delete");
				},
			);
		}
	}
});
