import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import DialogBaseCase from "./DialogBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const dialog = (view: Pick<View, "container">) => view.container.querySelector("dialog")!;
const slot = (view: Pick<View, "container">, name: string) =>
	dialog(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);

describeTargets("dialog/dialog-base", () => {
	it("adds no class of its own, and takes yours", async () => {
		const view = await mountScenario(DialogBaseCase, "default");
		expect(dialog(view).className).toBe("mine");
		expect(slot(view, "header")?.className).toBe("");
		expect(slot(view, "close")?.className).toBe("");
		expect(slot(view, "body")?.querySelector("#link")).not.toBeNull();
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["default", "close", "bare"]) {
			const view = await mountScenario(DialogBaseCase, scenario);
			await view.expectParity(scenario);
			// The browser hides it, with no stylesheet.
			expect(dialog(view).getClientRects()).toHaveLength(0);
			await view.unmount();
		}
	});

	it("renders your close button in place of its own", async () => {
		const view = await mountScenario(DialogBaseCase, "close");
		expect(dialog(view).querySelectorAll('[data-slot="close"]')).toHaveLength(1);
		expect(slot(view, "close")?.className).toBe("mine-close");
	});

	it("renders no actions without any", async () => {
		const view = await mountScenario(DialogBaseCase, "bare");
		expect(slot(view, "actions")).toBeNull();
	});

	it("dialog/controllable opens over the page and closes, with no CSS", interactive, async () => {
		const view = await mountScenario(DialogBaseCase, "default");
		await view.user.click(view.getByRole("button", { name: "Open" }));
		await view.expectParity("opened");
		await expect.poll(() => dialog(view).matches(":modal")).toBe(true);
		expect(document.activeElement?.id).toBe("link");
		await userEvent.click(slot(view, "close")!);
		await expect.poll(() => dialog(view).open).toBe(false);
		expect(view.emitted("close")).toEqual([["close-button", ""]]);
	});
});
