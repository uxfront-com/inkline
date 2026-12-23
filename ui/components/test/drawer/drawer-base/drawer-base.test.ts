import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import DrawerBaseCase from "./DrawerBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const drawer = (view: Pick<View, "container">) => view.container.querySelector("dialog")!;
const slot = (view: Pick<View, "container">, name: string) =>
	drawer(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);

describeTargets("drawer/drawer-base", () => {
	it("adds no class of its own, takes yours, and is at the end by default", async () => {
		const view = await mountScenario(DrawerBaseCase, "default");
		expect(drawer(view).className).toBe("mine");
		expect(drawer(view).getAttribute("data-side")).toBe("end");
		expect(slot(view, "close")?.className).toBe("");
		expect(slot(view, "body")?.querySelector("#link")).not.toBeNull();
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["default", "close", "bare", "role"]) {
			const view = await mountScenario(DrawerBaseCase, scenario);
			await view.expectParity(scenario);
			// The browser hides it, with no stylesheet.
			expect(drawer(view).getClientRects()).toHaveLength(0);
			await view.unmount();
		}
	});

	it("renders your close button in place of its own", async () => {
		const view = await mountScenario(DrawerBaseCase, "close");
		expect(drawer(view).querySelectorAll('[data-slot="close"]')).toHaveLength(1);
		expect(slot(view, "close")?.className).toBe("mine-close");
	});

	it("drawer/close-button stays when a page passes a role", async () => {
		const view = await mountScenario(DrawerBaseCase, "role");
		expect(drawer(view).hasAttribute("role")).toBe(false);
		expect(slot(view, "close")?.localName).toBe("button");
		expect(drawer(view).getAttribute("data-side")).toBe("top");
	});

	it("drawer/controllable opens over the page and closes, with no CSS", interactive, async () => {
		const view = await mountScenario(DrawerBaseCase, "default");
		await view.user.click(view.getByRole("button", { name: "Open" }));
		await view.expectParity("opened");
		await expect.poll(() => drawer(view).matches(":modal")).toBe(true);
		expect(document.activeElement?.id).toBe("link");
		await userEvent.click(slot(view, "close")!);
		await expect.poll(() => drawer(view).open).toBe(false);
		expect(view.emitted("close")).toEqual([["close-button", ""]]);
	});
});
