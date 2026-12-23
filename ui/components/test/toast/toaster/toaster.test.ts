import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import { allToasts, dismissToast, toast } from "../../../src/components/toast/toast";
import ToasterCase from "./ToasterCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const pause = (ms = 20) => new Promise((resolve) => setTimeout(resolve, ms));

/** What a test starts, which has to stop with it. */
const started: Array<() => void> = [];

// The toasts live in a module, which every test and target on the page shares, and each message
// stays in the live region for 5 seconds. So every test starts with no toast and an empty region.
afterEach(async () => {
	// A message waits up to 100 ms for a region that has just moved, so it lands before the next test.
	await pause(120);
	for (const stop of started.splice(0)) {
		stop();
	}
	dismissAll();
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

function dismissAll() {
	for (const { id } of allToasts()) {
		dismissToast(id);
	}
}

type Page = Pick<View, "container">;
/** The stack, wherever it is: it moves into a dialog, which is in the view too. */
const section = (view: Page) => view.container.querySelector<HTMLElement>("section[popover]")!;
const items = (view: Page) => [
	...section(view).querySelectorAll<HTMLElement>('[data-slot="toast"]'),
];
const dialog = (view: Page, id: string) =>
	view.container.querySelector<HTMLDialogElement>(`dialog#${id}`)!;
const button = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`button#${id}`)!;
const home = (view: Page) => view.container.querySelector("[data-toaster]")!;
const region = () => document.querySelector<HTMLElement>("[data-inkline-announcer]");
// Angular renders each component inside a host element that keeps none of its attributes, so a
// button's part is read through its host there.
const slotsOf = (element: Element) =>
	[...element.children].map(
		(child) =>
			child.getAttribute("data-slot") ??
			child.querySelector("[data-slot]")?.getAttribute("data-slot"),
	);

/**
 * Records each message as it reaches the live region: where the region was, and whether it was
 * ready, which is in place for at least 95 ms, and empty when it got there. A message that arrives
 * with its region, or soon after it, is `early`, and screen readers miss it. Start it before the
 * view mounts, so it sees the region arrive.
 *
 * It reads the clock inside `append`, which the announcer adds both with. A MutationObserver runs
 * only once the current task's code is done, so on a busy machine it starts the count late.
 */
function listen() {
	const heard: Array<string> = [];
	let place = region()?.parentElement;
	let placedAt = performance.now();
	let emptyWhenPlaced = true;
	const where = (element: Element | null) =>
		element === document.body ? "body" : element ? `${element.localName}#${element.id}` : "nowhere";
	const append = Element.prototype.append;
	Element.prototype.append = function (this: Element, ...nodes) {
		const now = performance.now();
		append.apply(this, nodes);
		const [node] = nodes;
		if (typeof node === "string" || node?.nodeType !== Node.ELEMENT_NODE) {
			return;
		}
		const added = node as Element;
		if (added.matches("[data-inkline-announcer]")) {
			place = added.parentElement;
			placedAt = performance.now();
			emptyWhenPlaced = added.childElementCount === 0;
		} else if (this.matches("[data-inkline-announcer]")) {
			// A region that got here some other way was never timed, so it doesn't count as ready.
			const timed = this.parentElement === place;
			const ready = timed && emptyWhenPlaced && now - placedAt >= 95;
			heard.push(`${where(this.parentElement)} ${ready ? "ready" : "early"} ${added.textContent}`);
		}
	};
	started.push(() => {
		Element.prototype.append = append;
	});
	return heard;
}

describeTargets("toast/toaster", () => {
	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["default", "options"]) {
			const view = await mountScenario(ToasterCase, scenario);
			await view.expectParity(scenario);
			expect(section(view).matches(":popover-open")).toBe(false);
			await view.unmount();
		}
	});

	it(
		"toast/deterministic-dom renders the recipes' markup, its parts in order",
		interactive,
		async () => {
			const heard = listen();
			const view = await mountScenario(ToasterCase, "default");
			toast("Message archived", {
				id: "archived",
				type: "success",
				action: { label: "Undo", onAction: () => {} },
			});
			await expect.poll(() => items(view).length).toBe(1);
			await expect.poll(() => heard.length).toBe(1);
			await view.expectParity("action");
			const [element] = items(view);
			expect(slotsOf(element!)).toEqual(["icon", "message", "action", "close"]);
			expect(element!.getAttribute("tabindex")).toBe("-1");
		},
	);

	it("toast/root-attributes keeps the recipe's class on the stack", async () => {
		const view = await mountScenario(ToasterCase, "default");
		expect(section(view).classList.contains("toaster")).toBe(true);
		expect(home(view).getAttribute("class")).toBeNull();
	});

	it(
		"toast/role-and-name finds the stack and its toasts by role and name",
		interactive,
		async () => {
			const view = await mountScenario(ToasterCase, "options");
			toast("Gespeichert", { type: "success" });
			await expect.poll(() => items(view).length).toBe(1);
			const stack = view.getByRole("region", { name: "Benachrichtigungen (F8)" });
			await expect.element(stack.getByRole("listitem")).toBeVisible();
			await expect.element(stack.getByRole("button", { name: "Schließen" })).toBeVisible();
			await expect.element(view.locator).toHaveNoAxeViolations();
		},
	);

	it(
		"toast/close-button is an Inkline Button that's always visible, and closes its toast",
		interactive,
		async () => {
			const view = await mountScenario(ToasterCase, "options");
			toast("Gespeichert");
			await expect.poll(() => items(view).length).toBe(1);
			const close = view.getByRole("button", { name: "Schließen" });
			await expect.element(close).toBeVisible();
			await userEvent.click(close);
			await expect.poll(() => items(view).length).toBe(0);
		},
	);

	it(
		"toast/in-modal shows and announces inside the modal dialog on top, and back out",
		interactive,
		async () => {
			const heard = listen();
			const view = await mountScenario(ToasterCase, "default");
			/** Raises a toast, waits until it's heard, and closes it, so the next one shows. */
			const say = async (message: string) => {
				const before = heard.length;
				const handle = toast(message);
				await expect.poll(() => heard.length).toBe(before + 1);
				handle.dismiss();
			};

			await say("Saved");
			expect(section(view).parentElement).toBe(home(view));

			// Inkline's Dialog, and a toast from a button inside it.
			await userEvent.click(button(view, "open"));
			await expect.poll(() => section(view).parentElement).toBe(dialog(view, "edit"));
			expect(dialog(view, "edit").contains(region())).toBe(true);
			await userEvent.click(button(view, "copy"));
			await expect.poll(() => heard.length).toBe(2);
			dismissAll();

			// A dialog that closes in the same tick as its toast.
			dialog(view, "edit").close();
			toast("Changes saved");
			await expect.poll(() => heard.length).toBe(3);
			expect(section(view).parentElement).toBe(home(view));
			dismissAll();

			// A native dialog.
			dialog(view, "native").showModal();
			await say("Three");
			expect(section(view).parentElement).toBe(dialog(view, "native"));
			dialog(view, "native").close();
			await expect.poll(() => section(view).parentElement).toBe(home(view));
			await say("Four");

			// A dialog that isn't modal leaves the page around it reachable, so the stack stays. The region
			// goes where focus is, in it, as it does for every component.
			dialog(view, "plain").show();
			await say("Five");
			expect(section(view).parentElement).toBe(home(view));
			dialog(view, "plain").close();

			// Two dialogs, one on top of the other.
			await userEvent.click(button(view, "open"));
			await userEvent.click(button(view, "discard-open"));
			await expect.poll(() => section(view).parentElement).toBe(dialog(view, "discard"));
			await say("Six");
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => dialog(view, "discard").open).toBe(false);
			await expect.poll(() => section(view).parentElement).toBe(dialog(view, "edit"));
			await say("Seven");
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => section(view).parentElement).toBe(home(view));
			await say("Eight");

			expect(heard).toEqual([
				"body ready Saved",
				"dialog#edit ready Success: Link copied",
				"body ready Changes saved",
				"dialog#native ready Three",
				"body ready Four",
				"dialog#plain ready Five",
				"dialog#discard ready Six",
				"dialog#edit ready Seven",
				"body ready Eight",
			]);
		},
	);

	it(
		"toast/in-modal goes back when a dialog leaves the page with the stack inside",
		interactive,
		async () => {
			const heard = listen();
			const view = await mount(ToasterCase, { props: { native: true } });
			dialog(view, "native").showModal();
			const saved = toast("Saved");
			await expect.poll(() => heard.length).toBe(1);
			expect(section(view).parentElement).toBe(dialog(view, "native"));
			saved.dismiss();
			await view.rerender({ native: false });
			await expect.poll(() => section(view)?.parentElement).toBe(home(view));
			// One stack, in the Toaster's own root.
			expect(view.container.querySelectorAll("[data-toaster], section[popover]")).toHaveLength(2);
			region()?.replaceChildren();
			await view.expectParity("native-gone");
			toast("Copied");
			await expect.poll(() => heard.length).toBe(2);
			expect(heard).toEqual(["dialog#native ready Saved", "body ready Copied"]);
		},
	);

	it(
		"toast/in-modal leaves the dialog with the Toaster when it unmounts there",
		interactive,
		async () => {
			const view = await mount(ToasterCase, { props: { toaster: true } });
			await userEvent.click(button(view, "open"));
			await expect.poll(() => section(view)?.parentElement).toBe(dialog(view, "edit"));
			toast("Link copied");
			await expect.poll(() => items(view).length).toBe(1);
			await expect.poll(() => region()?.textContent).toBe("Link copied");
			// The region was made in <body>, where the harness marked it with the number of the view,
			// which depends on the tests that ran before. It's inside the dialog now, in the markup.
			region()?.removeAttribute("data-testid");
			await view.rerender({ toaster: false });
			await expect.poll(() => view.container.querySelector("section[popover]")).toBeNull();
			// The dialog's buttons keep the region, once they've had focus, and its message goes.
			region()?.replaceChildren();
			await view.expectParity("unmounted-in-dialog");
			expect(dialog(view, "edit").matches(":modal")).toBe(true);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => dialog(view, "edit").open).toBe(false);
		},
	);
});
