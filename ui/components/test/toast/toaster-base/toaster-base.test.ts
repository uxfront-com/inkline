import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterEach, expect, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { allToasts, dismissToast, toast } from "../../../src/components/toast/toast";
import ToasterBaseCase from "./ToasterBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const pause = (ms = 20) => new Promise((resolve) => setTimeout(resolve, ms));

// The toasts live in a module, which every test and target on the page shares, and each message
// stays in the live region for 5 seconds. So every test starts with no toast, an empty region and
// the page's own timers.
afterEach(async () => {
	// A message waits up to 100 ms for a region that has just moved, so it lands before the next test.
	await pause(120);
	for (const { id } of allToasts()) {
		dismissToast(id);
	}
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
	vi.restoreAllMocks();
});

type Page = Pick<View, "container">;
const section = (view: Page) => view.container.querySelector("section")!;
const items = (view: Page) => [
	...section(view).querySelectorAll<HTMLElement>('[data-slot="toast"]'),
];
const item = (view: Page, index: number) => items(view)[index]!;
// Angular renders each component inside a host element that keeps none of its attributes, so a
// button's part is read through its host there.
const slotsOf = (element: Element) =>
	[...element.children].map(
		(child) =>
			child.getAttribute("data-slot") ??
			child.querySelector("[data-slot]")?.getAttribute("data-slot"),
	);
/** Points at the stack, or away from it, as the mouse does. */
const point = (view: Page, type: "mouseenter" | "mouseleave") =>
	section(view).dispatchEvent(new MouseEvent(type));
const part = (element: Element, name: string) =>
	element.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const messages = (view: Page) =>
	items(view).map((element) => part(element, "message")?.textContent?.trim());
const region = () => document.querySelector<HTMLElement>("[data-inkline-announcer]");
/** What the live region holds, one entry for each message. */
const heard = () => [...(region()?.children ?? [])].map((message) => message.textContent);
const save = (view: Page) => view.container.querySelector<HTMLElement>("#save")!;
const focused = () => document.activeElement;
const undo = (onAction = () => {}) => ({ label: "Undo", onAction });

/**
 * Takes over the timers of 4 seconds or more, which are a toast's time and a message's stay in the
 * region, so a test runs them when it moves the clock on. The shorter ones, the framework's and the
 * stack's own, run as usual. The test page doesn't have focus, so it says it does, or every toast
 * would be paused.
 */
function clock() {
	vi.spyOn(document, "hasFocus").mockReturnValue(true);
	const setTimer = window.setTimeout.bind(window);
	const clearTimer = window.clearTimeout.bind(window);
	let now = 0;
	let last = 1_000_000;
	const timers = new Map<number, { at: number; run: () => void }>();
	vi.spyOn(window, "setTimeout").mockImplementation(((
		run: () => void,
		ms = 0,
		...args: Array<unknown>
	) => {
		if (ms < 4000) {
			return setTimer(run, ms, ...args);
		}
		last += 1;
		timers.set(last, { at: now + ms, run });
		return last;
	}) as typeof window.setTimeout);
	vi.spyOn(window, "clearTimeout").mockImplementation((id) => {
		if (typeof id !== "number" || !timers.delete(id)) {
			clearTimer(id);
		}
	});
	return {
		/** Moves the clock on by `ms`, running each timer that's due on the way, in order. */
		advance(ms: number) {
			const end = now + ms;
			for (;;) {
				const due = [...timers].filter(([, timer]) => timer.at <= end);
				due.sort(([, a], [, b]) => a.at - b.at);
				const [next] = due;
				if (!next) {
					break;
				}
				timers.delete(next[0]);
				now = next[1].at;
				next[1].run();
			}
			now = end;
		},
	};
}

/** Moves the pointer onto the Save button, off where the stack shows, which it would pause. */
const away = (view: View) => userEvent.hover(view.getByRole("button", { name: "Save" }));

/** Waits for the stack to show `count` toasts. */
async function withToasts(view: View, count: number) {
	await expect.poll(() => items(view).length).toBe(count);
	return view;
}

describeTargets("toast/toaster-base", () => {
	it(
		"renders a closed, empty stack, the same on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of ["default", "options"]) {
				const view = await mountScenario(ToasterBaseCase, scenario);
				await view.expectParity(scenario);
				expect(section(view).getAttribute("popover")).toBe("manual");
				expect(items(view)).toHaveLength(0);
				await view.unmount();
			}
		},
	);

	it("toast/landmark is a region named Notifications, with its hotkey", async () => {
		const view = await mountScenario(ToasterBaseCase, "default");
		expect(section(view).localName).toBe("section");
		expect(section(view).getAttribute("aria-label")).toBe("Notifications (F8)");
		await view.unmount();
		const named = await mountScenario(ToasterBaseCase, "options");
		expect(section(named).getAttribute("aria-label")).toBe("Benachrichtigungen");
	});

	it("toast/landmark is there only while toasts show", interactive, async () => {
		const view = await mountScenario(ToasterBaseCase, "default");
		expect(section(view).matches(":popover-open")).toBe(false);
		expect(view.getByRole("region").query()).toBeNull();
		const saved = toast("Changes saved");
		await withToasts(view, 1);
		expect(section(view).matches(":popover-open")).toBe(true);
		await expect
			.element(view.getByRole("region", { name: "Notifications (F8)" }))
			.toBeInTheDocument();
		saved.dismiss();
		await expect.poll(() => section(view).matches(":popover-open")).toBe(false);
		await withToasts(view, 0);
	});

	it(
		"toast/role-and-name finds the stack by role and name, and each toast in its list",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			toast("Changes saved", { id: "saved", type: "success" });
			await withToasts(view, 1);
			await expect.poll(heard).toHaveLength(1);
			await view.expectParity("shown");
			await expect.element(view.locator).toHaveAriaTree(`
      - button "Save"
      - region "Notifications (F8)":
        - list:
          - listitem:
            - paragraph: "Success: Changes saved"
            - button "Close"
    `);
			const stack = view.getByRole("region", { name: "Notifications (F8)" });
			const listItem = stack.getByRole("list").getByRole("listitem");
			await expect.element(listItem).toBeVisible();
			expect(part(listItem.element(), "message")?.textContent).toBe("Success: Changes saved");
			await expect.element(view.locator).toHaveNoAxeViolations();
		},
	);

	it(
		"toast/polite announces through a polite region that's there before the first toast",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			// Ready as the Toaster mounts, long before anything is said.
			expect(region()?.getAttribute("role")).toBe("status");
			expect(region()?.getAttribute("aria-atomic")).toBe("false");
			expect(region()?.hasAttribute("aria-live")).toBe(false);
			expect(heard()).toEqual([]);
			toast("Couldn't sync", { type: "error" });
			await expect.poll(heard).toEqual(["Error: Couldn't sync"]);
			// The visible stack is never a live region of its own, and nothing is an alert.
			expect(section(view).hasAttribute("aria-live")).toBe(false);
			expect(section(view).querySelector("[aria-live], [role]")).toBeNull();
			expect(document.querySelector('[role="alert"], [aria-live="assertive"]')).toBeNull();
		},
	);

	it(
		"toast/announce-once says the type, the message and the action, never the close button",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			toast("Message archived", { type: "success", action: undo() });
			await expect.poll(heard).toEqual(["Success: Message archived. Undo available"]);
			await withToasts(view, 1);
			toast("Link copied");
			await withToasts(view, 2);
			await expect.poll(heard).toHaveLength(2);
			// Neither another toast nor one closing says it again.
			item(view, 1).querySelector<HTMLElement>('[data-slot="close"]')!.click();
			await withToasts(view, 1);
			await pause(150);
			expect(heard()).toEqual(["Success: Message archived. Undo available", "Link copied"]);
		},
	);

	it(
		"toast/announce-once leaves info's type unsaid, and takes labels and a hint of yours",
		interactive,
		async () => {
			await mount(ToasterBaseCase, {
				props: { typeLabels: { warning: "Attention" }, actionHint: "Action : {action}" },
			});
			toast("Nouvelle version");
			toast("Quota presque atteint", {
				type: "warning",
				action: { label: "Gérer", onAction: () => {} },
			});
			await expect
				.poll(heard)
				.toEqual(["Nouvelle version. Attention: Quota presque atteint. Action : Gérer"]);
		},
	);

	it(
		"toast/queue shows three at most, newest first, and the rest as they show",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			for (const [index, message] of ["One", "Two", "Three", "Four"].entries()) {
				toast(message, { type: "warning" });
				await expect.poll(heard).toHaveLength(Math.min(index + 1, 3));
			}
			await withToasts(view, 3);
			expect(messages(view)).toEqual(["Warning: Three", "Warning: Two", "Warning: One"]);
			expect(heard()).toEqual(["Warning: One", "Warning: Two", "Warning: Three"]);
			part(item(view, 2), "close")!.click();
			await expect
				.poll(() => messages(view))
				.toEqual(["Warning: Four", "Warning: Three", "Warning: Two"]);
			await expect.poll(heard).toHaveLength(4);
			expect(heard().at(-1)).toBe("Warning: Four");
		},
	);

	it("toast/queue announces toasts made together, together", interactive, async () => {
		await mountScenario(ToasterBaseCase, "default");
		toast("Changes saved");
		toast("3 files uploaded");
		await expect.poll(heard).toEqual(["Changes saved. 3 files uploaded"]);
	});

	it("toast/queue shows a repeat once, and announces it again", interactive, async () => {
		const view = await mountScenario(ToasterBaseCase, "default");
		toast("Changes saved");
		await expect.poll(heard).toHaveLength(1);
		toast("Changes saved");
		await expect.poll(heard).toEqual(["Changes saved", "Changes saved"]);
		expect(items(view)).toHaveLength(1);
	});

	it("toast/queue takes another number to show at once", interactive, async () => {
		const view = await mount(ToasterBaseCase, { props: { max: 1 } });
		toast("One");
		toast("Two");
		await withToasts(view, 1);
		await pause(150);
		expect(messages(view)).toEqual(["One"]);
		expect(heard()).toEqual(["One"]);
	});

	it("toast/no-focus never moves focus when a toast shows", interactive, async () => {
		const view = await mountScenario(ToasterBaseCase, "default");
		save(view).focus();
		toast("Changes saved");
		await withToasts(view, 1);
		await pause(50);
		expect(focused()).toBe(save(view));
	});

	it("toast/keyboard reaches the action and close button with Tab", interactive, async () => {
		const view = await mountScenario(ToasterBaseCase, "default");
		toast("Message archived", { action: undo() });
		await withToasts(view, 1);
		save(view).focus();
		await userEvent.keyboard("{F8}");
		expect(focused()).toBe(item(view, 0));
		await userEvent.tab();
		expect(focused()).toBe(part(item(view, 0), "action"));
		await userEvent.tab();
		expect(focused()).toBe(part(item(view, 0), "close"));
	});

	it(
		"toast/keyboard closes the focused toast with Escape, and it goes no further",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			toast("Older", { type: "warning" });
			toast("Message archived", { action: undo() });
			await withToasts(view, 2);
			const reached: Array<string> = [];
			const listen = (event: KeyboardEvent) => reached.push(event.key);
			window.addEventListener("keydown", listen);
			try {
				part(item(view, 0), "action")!.focus();
				await userEvent.keyboard("{Escape}");
				await expect.poll(() => messages(view)).toEqual(["Warning: Older"]);
				expect(reached).toEqual([]);
			} finally {
				window.removeEventListener("keydown", listen);
			}
		},
	);

	it(
		"toast/keyboard runs the action and closes the toast when it's pressed",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			const onAction = vi.fn();
			toast("Message archived", { action: undo(onAction) });
			await withToasts(view, 1);
			await userEvent.click(view.getByRole("button", { name: "Undo" }));
			expect(onAction).toHaveBeenCalledOnce();
			await withToasts(view, 0);
		},
	);

	it("toast/hotkey moves focus to the newest toast with F8", interactive, async () => {
		const view = await mountScenario(ToasterBaseCase, "default");
		toast("Older");
		toast("Newer");
		await withToasts(view, 2);
		save(view).focus();
		await userEvent.keyboard("{F8}");
		expect(focused()).toBe(item(view, 0));
		expect(item(view, 0).textContent).toContain("Newer");
	});

	it("toast/hotkey takes another key, or none", interactive, async () => {
		const view = await mount(ToasterBaseCase, { props: { hotkey: "F6" } });
		toast("Changes saved");
		await withToasts(view, 1);
		expect(section(view).getAttribute("aria-label")).toBe("Notifications (F6)");
		save(view).focus();
		await userEvent.keyboard("{F8}");
		expect(focused()).toBe(save(view));
		await userEvent.keyboard("{F6}");
		expect(focused()).toBe(item(view, 0));
		await view.unmount();

		const none = await mount(ToasterBaseCase, { props: { hotkey: null } });
		toast("Link copied");
		await withToasts(none, 2);
		expect(section(none).getAttribute("aria-label")).toBe("Notifications");
		save(none).focus();
		const press = new KeyboardEvent("keydown", { key: "F8", bubbles: true, cancelable: true });
		save(none).dispatchEvent(press);
		expect(press.defaultPrevented).toBe(false);
		expect(focused()).toBe(save(none));
	});

	it(
		"toast/return-focus hands focus to the next toast, then back where it was",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			toast("Older", { type: "warning" });
			toast("Newer", { type: "warning" });
			await withToasts(view, 2);
			save(view).focus();
			await userEvent.keyboard("{F8}");
			expect(focused()).toBe(item(view, 0));
			await userEvent.click(
				view.getByRole("listitem").first().getByRole("button", { name: "Close" }),
			);
			await expect.poll(() => messages(view)).toEqual(["Warning: Older"]);
			await expect.poll(focused).toBe(item(view, 0));
			await userEvent.keyboard("{Escape}");
			await withToasts(view, 0);
			await expect.poll(focused).toBe(save(view));
		},
	);

	it(
		"toast/return-focus hands focus on when your code closes the toast that has it",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			const older = toast("Older", { type: "error" });
			const newer = toast("Newer", { type: "error" });
			await withToasts(view, 2);
			save(view).focus();
			await userEvent.keyboard("{F8}");
			newer.dismiss();
			await withToasts(view, 1);
			await expect.poll(focused).toBe(item(view, 0));
			older.dismiss();
			await withToasts(view, 0);
			await expect.poll(focused).toBe(save(view));
		},
	);

	it(
		"toast/close-button gives every toast a close button, last, named by closeLabel",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "options");
			toast("Gespeichert");
			toast("Link kopiert", { action: { label: "Öffnen", onAction: () => {} } });
			await withToasts(view, 2);
			for (const element of items(view)) {
				const buttons = [...element.querySelectorAll("button")];
				expect(buttons.at(-1)?.getAttribute("data-slot")).toBe("close");
				expect(buttons.at(-1)?.getAttribute("aria-label") ?? buttons.at(-1)?.textContent).toContain(
					"Schließen",
				);
			}
			await expect.element(view.getByRole("button", { name: "Schließen" }).first()).toBeVisible();
			await userEvent.click(view.getByRole("button", { name: "Schließen" }).first());
			await expect.poll(() => messages(view)).toEqual(["Gespeichert"]);
		},
	);

	it(
		"toast/persist-actions never closes a toast with an action, a warning or an error",
		interactive,
		async () => {
			const time = clock();
			const view = await mountScenario(ToasterBaseCase, "default");
			await away(view);
			toast("Message archived", { action: undo() });
			toast("Storage almost full", { type: "warning" });
			toast("Couldn't sync", { type: "error" });
			await withToasts(view, 3);
			time.advance(60 * 60 * 1000);
			await pause(50);
			expect(items(view)).toHaveLength(3);
		},
	);

	it(
		"toast/reading-time shows a short message for 6 seconds, and a longer one for longer",
		interactive,
		async () => {
			const time = clock();
			const view = await mountScenario(ToasterBaseCase, "default");
			await away(view);
			toast("Changes saved");
			toast("Your changes were saved, and everyone on the project can see the new version now");
			await withToasts(view, 2);
			time.advance(5999);
			await pause(50);
			expect(items(view)).toHaveLength(2);
			time.advance(1);
			await withToasts(view, 1);
			// 15 words: 4 seconds, and 300ms for each.
			time.advance(4000 + 300 * 15 - 6000 - 1);
			await pause(50);
			expect(items(view)).toHaveLength(1);
			time.advance(1);
			await withToasts(view, 0);
		},
	);

	it(
		"toast/reading-time starts the time again when a message is repeated",
		interactive,
		async () => {
			const time = clock();
			const view = await mountScenario(ToasterBaseCase, "default");
			await away(view);
			toast("Changes saved");
			await withToasts(view, 1);
			time.advance(5000);
			toast("Changes saved");
			time.advance(5999);
			await pause(50);
			expect(items(view)).toHaveLength(1);
			time.advance(1);
			await withToasts(view, 0);
		},
	);

	it(
		"toast/adjustable-time never closes toasts on their own with a duration of null",
		interactive,
		async () => {
			const time = clock();
			const view = await mount(ToasterBaseCase, { props: { duration: null } });
			await away(view);
			toast("Changes saved");
			await withToasts(view, 1);
			time.advance(60 * 60 * 1000);
			await pause(50);
			expect(items(view)).toHaveLength(1);
		},
	);

	it(
		"toast/adjustable-time takes a longer duration, like ten times the default",
		interactive,
		async () => {
			const time = clock();
			const view = await mount(ToasterBaseCase, { props: { duration: 60_000 } });
			await away(view);
			toast("Changes saved");
			await withToasts(view, 1);
			time.advance(59_999);
			await pause(50);
			expect(items(view)).toHaveLength(1);
			time.advance(1);
			await withToasts(view, 0);
		},
	);

	it(
		"toast/pause-on-hover-focus pauses while the stack is hovered, then gives the full time again",
		interactive,
		async () => {
			const time = clock();
			const view = await mountScenario(ToasterBaseCase, "default");
			await away(view);
			toast("Changes saved");
			await withToasts(view, 1);
			time.advance(5000);
			point(view, "mouseenter");
			time.advance(60_000);
			await pause(50);
			expect(items(view)).toHaveLength(1);
			point(view, "mouseleave");
			time.advance(5999);
			await pause(50);
			expect(items(view)).toHaveLength(1);
			time.advance(1);
			await withToasts(view, 0);
		},
	);

	it(
		"toast/pause-on-hover-focus pauses while focus is in the stack, then gives the full time again",
		interactive,
		async () => {
			const time = clock();
			const view = await mountScenario(ToasterBaseCase, "default");
			await away(view);
			toast("Changes saved");
			await withToasts(view, 1);
			time.advance(5000);
			part(item(view, 0), "close")!.focus();
			time.advance(60_000);
			await pause(50);
			expect(items(view)).toHaveLength(1);
			save(view).focus();
			// The stack looks again once focus has gone where it's going.
			await pause(50);
			time.advance(5999);
			await pause(50);
			expect(items(view)).toHaveLength(1);
			time.advance(1);
			await withToasts(view, 0);
		},
	);

	it("toast/pause-in-background pauses while the page is hidden", interactive, async () => {
		const time = clock();
		const view = await mountScenario(ToasterBaseCase, "default");
		await away(view);
		toast("Changes saved");
		await withToasts(view, 1);
		time.advance(5000);
		const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
		document.dispatchEvent(new Event("visibilitychange"));
		time.advance(60_000);
		await pause(50);
		expect(items(view)).toHaveLength(1);
		hidden.mockReturnValue(false);
		document.dispatchEvent(new Event("visibilitychange"));
		time.advance(5999);
		await pause(50);
		expect(items(view)).toHaveLength(1);
		time.advance(1);
		await withToasts(view, 0);
	});

	it(
		"toast/pause-in-background pauses while the window doesn't have focus",
		interactive,
		async () => {
			const time = clock();
			const view = await mountScenario(ToasterBaseCase, "default");
			await away(view);
			toast("Changes saved");
			await withToasts(view, 1);
			time.advance(5000);
			vi.mocked(document.hasFocus).mockReturnValue(false);
			window.dispatchEvent(new Event("blur"));
			time.advance(60_000);
			await pause(50);
			expect(items(view)).toHaveLength(1);
			vi.mocked(document.hasFocus).mockReturnValue(true);
			window.dispatchEvent(new Event("focus"));
			time.advance(5999);
			await pause(50);
			expect(items(view)).toHaveLength(1);
			time.advance(1);
			await withToasts(view, 0);
		},
	);

	it(
		"toast/controllable returns a handle that closes the toast from anywhere",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			const saved = toast("Changes saved", { type: "warning" });
			expect(saved.id).toMatch(/^toast-\d+$/);
			await withToasts(view, 1);
			expect(item(view, 0).getAttribute("data-id")).toBe(saved.id);
			saved.dismiss();
			await withToasts(view, 0);
		},
	);

	it("toast/controllable never generates an id a caller already took", interactive, async () => {
		const view = await mountScenario(ToasterBaseCase, "default");
		// The generated ids count up from where earlier tests left them, so
		// take the next one as a caller's own id first.
		const probe = toast("Probe", { type: "warning" });
		const next = Number(probe.id.replace("toast-", "")) + 1;
		probe.dismiss();
		const custom = toast("Custom", { id: `toast-${next}`, type: "warning" });
		const auto = toast("Auto", { type: "warning" });
		expect(auto.id).not.toBe(custom.id);
		await withToasts(view, 2);
		auto.dismiss();
		await withToasts(view, 1);
		expect(messages(view)).toEqual(["Warning: Custom"]);
	});

	it(
		"toast/controllable replaces a toast with the same id in place, and says only the new text",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			toast("Older", { type: "warning" });
			toast("Uploading…", { id: "upload", type: "warning" });
			toast("Newer", { type: "warning" });
			await withToasts(view, 3);
			await expect.poll(heard).toHaveLength(1);
			const handle = toast("Uploaded", { id: "upload", type: "success" });
			expect(handle.id).toBe("upload");
			await expect
				.poll(() => messages(view))
				.toEqual(["Warning: Newer", "Success: Uploaded", "Warning: Older"]);
			expect(item(view, 1).getAttribute("data-id")).toBe("upload");
			expect(item(view, 1).getAttribute("data-type")).toBe("success");
			await expect.poll(heard).toHaveLength(2);
			expect(heard()[1]).toBe("Success: Uploaded");
		},
	);

	it(
		"toast/root-attributes puts your class, attributes and listeners on the stack",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			expect(section(view).className).toBe("mine");
			expect(section(view).getAttribute("data-testid")).toBe("toasts");
			expect(view.container.querySelector("[data-toaster]")?.attributes).toHaveLength(1);
			toast("Changes saved");
			await withToasts(view, 1);
			await userEvent.hover(view.getByRole("listitem"));
			await expect.poll(() => view.emitted("hover")).toEqual([[]]);
			// Away again, so the pointer is off the stack of the next test.
			await userEvent.hover(view.getByRole("button", { name: "Save" }));
		},
	);

	it(
		"toast/deterministic-dom renders the same markup for the same toasts, its parts in order",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			const raise = () =>
				toast("Message archived", { id: "archived", type: "success", action: undo() });
			raise();
			await withToasts(view, 1);
			await expect.poll(heard).toHaveLength(1);
			await view.expectParity("action");
			const first = section(view).innerHTML;
			dismissToast("archived");
			await withToasts(view, 0);
			raise();
			await withToasts(view, 1);
			expect(section(view).innerHTML).toBe(first);
			expect(slotsOf(item(view, 0))).toEqual(["icon", "message", "action", "close"]);
			expect(item(view, 0).getAttribute("tabindex")).toBe("-1");
		},
	);

	it(
		"toast/data-attributes mirrors each toast's id and type, and marks its parts",
		interactive,
		async () => {
			const view = await mountScenario(ToasterBaseCase, "default");
			toast("Couldn't sync", { id: "sync", type: "error" });
			await withToasts(view, 1);
			const element = item(view, 0);
			expect(element.getAttribute("data-slot")).toBe("toast");
			expect(element.getAttribute("data-id")).toBe("sync");
			expect(element.getAttribute("data-type")).toBe("error");
			expect(part(element, "type")?.textContent).toBe("Error: ");
			expect(part(element, "icon")?.getAttribute("aria-hidden")).toBe("true");
			expect(section(view).querySelector("ol")?.getAttribute("data-slot")).toBe("list");
		},
	);

	it("toast/dev-warnings warns when there's no Toaster to show a toast", async () => {
		allowConsole(
			/no Toaster is in the page/,
			"The test raises a toast with no Toaster on purpose.",
		);
		await mount(ToasterBaseCase, { props: { toaster: false } });
		toast("Changes saved");
		expect(
			capturedConsole().filter(({ message }) => message.includes("no Toaster is in the page")),
		).toHaveLength(1);
	});

	it(
		"toast/dev-warnings warns when a toast has no message, and not otherwise",
		interactive,
		async () => {
			allowConsole(/has no message/, "The test raises a toast with no message on purpose.");
			const view = await mountScenario(ToasterBaseCase, "default");
			toast(" ");
			toast("Changes saved");
			await withToasts(view, 2);
			expect(capturedConsole().map(({ message }) => message)).toEqual([
				expect.stringContaining("has no message"),
			]);
		},
	);
});
