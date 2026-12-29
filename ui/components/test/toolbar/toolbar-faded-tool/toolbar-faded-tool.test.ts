import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";

import { act, barOf, focusOn, press, ready, tabBack, useToolbarPage } from "../page";
import ToolbarFadedToolCase from "./ToolbarFadedToolCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const wait = () => new Promise((resolve) => setTimeout(resolve, 300));

useToolbarPage();

describeTargets("toolbar/toolbar-faded-tool", () => {
	for (const hides of ["visibility: hidden", "display: none"]) {
		it(
			`toolbar/one-tab-stop: Tab still reaches the bar once ${hides} hides its last tool`,
			interactive,
			async () => {
				const style = document.createElement("style");
				style.textContent = `.faded.faded { ${hides} }`;
				document.head.append(style);
				try {
					const view = await mount(ToolbarFadedToolCase);
					await ready(view);
					focusOn(view, "before");
					await press("Tab");
					expect(await press("ArrowRight")).toBe("Delete");
					focusOn(view, "after");
					act(view, "gone");
					await wait();
					const gone = [...barOf(view).querySelectorAll("button")][1]!;
					expect(gone.checkVisibility({ visibilityProperty: true })).toBe(false);
					expect(await tabBack()).toBe("Copy");
					focusOn(view, "before");
					expect(await press("Tab")).toBe("Copy");
				} finally {
					style.remove();
				}
			},
		);
	}
});
