import { describeTargets, it, mount } from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";

import { allToasts, dismissToast } from "../../../src/components/toast/toast";
import QueueTimersCase from "./QueueTimersCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The toasts live in a module that every test and target on the page shares, so each test starts
// with none.
afterEach(() => {
	for (const { id } of allToasts()) {
		dismissToast(id);
	}
});

describeTargets("toast/queue-timers", () => {
	it(
		"shows three toasts raised from a component's inline handler and its timers, newest first, then the fourth when one closes",
		interactive,
		async () => {
			const view = await mount(QueueTimersCase, {});
			const messages = () =>
				[...view.container.querySelectorAll('[data-slot="toast"] [data-slot="message"]')].map(
					(element) => element.textContent!.trim(),
				);
			view.container.querySelector<HTMLElement>("button#four")!.click();
			await expect.poll(messages).toEqual(["Link copied", "3 files uploaded", "Changes saved"]);
			// The fourth waits for its turn, and nothing else arrives.
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect(messages()).toEqual(["Link copied", "3 files uploaded", "Changes saved"]);

			// Close the oldest with its close button, the last button in the toast.
			const oldest = [...view.container.querySelectorAll('[data-slot="toast"]')].at(-1)!;
			[...oldest.querySelectorAll<HTMLElement>("button")].at(-1)!.click();
			await expect.poll(messages).toEqual(["Project shared", "Link copied", "3 files uploaded"]);
		},
	);
});
