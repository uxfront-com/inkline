import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { afterEach, beforeEach, expect, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { confirmDialog, hasHosts } from "../../../src/components/confirm-dialog/confirm";
import type { ConfirmDialogOptions } from "../../../src/components/confirm-dialog/confirm";
import ConfirmDialogBaseCase from "./ConfirmDialogBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

beforeEach(() => {
	vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
	vi.restoreAllMocks();
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

const dialog = () => document.querySelector<HTMLDialogElement>('dialog[role="alertdialog"]')!;
const button = (name: string) =>
	dialog().querySelector<HTMLButtonElement>(`button[data-slot="${name}"]`)!;

/** Asks once the Confirm Dialog can answer, which on some targets takes a moment. */
async function ask(options: Partial<ConfirmDialogOptions> = {}) {
	await expect.poll(hasHosts).toBe(true);
	return confirmDialog({ title: "Delete Atlas?", confirmLabel: "Delete project", ...options });
}

describeTargets("confirm-dialog/confirm-dialog-base", () => {
	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["default", "classes"]) {
			const view = await mountScenario(ConfirmDialogBaseCase, scenario);
			expect(dialog().open).toBe(false);
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	it(
		"confirm-dialog/root-element puts a class around the dialog, and the rest on it",
		interactive,
		async () => {
			const view = await mountScenario(ConfirmDialogBaseCase, "default");
			const element = dialog();
			expect(element.closest("div.mine")).not.toBeNull();
			expect(element.classList.contains("mine")).toBe(false);
			expect(element.getAttribute("data-testid")).toBe("question");
			const asked = ask();
			await expect.poll(() => element.matches(":modal")).toBe(true);
			await userEvent.hover(button("cancel"));
			await expect.poll(() => view.emitted("hover")?.length ?? 0).toBeGreaterThan(0);
			await userEvent.keyboard("{Escape}");
			expect(await asked).toBe(false);
		},
	);

	it("gives each part its class", interactive, async () => {
		await mountScenario(ConfirmDialogBaseCase, "classes");
		for (const destructive of [true, false]) {
			let fail = () => {};
			const asked = ask({
				destructive,
				onConfirm: () =>
					new Promise((_, reject) => {
						fail = () => reject(new Error("503"));
					}),
			});
			await expect.poll(() => dialog().matches(":modal")).toBe(true);
			expect(dialog().classList.contains("my-dialog")).toBe(true);
			expect(button("cancel").classList.contains("my-cancel")).toBe(true);
			await expect
				.poll(() => button("confirm").className.trim())
				.toBe(destructive ? "my-destructive" : "my-confirm");
			await userEvent.click(button("confirm"));
			await expect.poll(() => dialog().querySelector("svg.my-spinner")).not.toBeNull();
			fail();
			await expect.poll(() => dialog().querySelector("div.my-error")).not.toBeNull();
			await userEvent.keyboard("{Escape}");
			expect(await asked).toBe(false);
		}
	});
});
