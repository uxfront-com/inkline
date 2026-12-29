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

import AlertBaseCase from "./AlertBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const nothingToSay = /\[IAlert\] has no heading and no message/;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Longer than a message waits for a region that was just added. */
const SETTLED = 150;

// Each message stays in the page's live region for 5 seconds, so every test starts with it empty.
afterEach(async () => {
	vi.restoreAllMocks();
	await pause(SETTLED);
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

type Page = Pick<View, "container">;
const alerts = (view: Page) => [...view.container.querySelectorAll<HTMLElement>("[data-type]")];
const alert = (view: Page) => alerts(view)[0]!;
const part = (element: Element, name: string) =>
	element.querySelector<HTMLElement>(`[data-slot="${name}"]`);
/** The alert's own parts, in order, without what's inside its buttons. */
const parts = (element: Element) =>
	[...element.querySelectorAll("[data-slot]")]
		.filter((child) => !child.parentElement?.closest("button"))
		.map((child) => child.getAttribute("data-slot"));
/** What the polite live region holds, one entry for each message. */
const heard = () =>
	[...(document.querySelector("[data-inkline-announcer]")?.children ?? [])].map(
		(message) => message.textContent,
	);
const show = (view: View) => userEvent.click(view.getByRole("button", { name: "Show" }));

type Kind = "polite" | "assertive" | "quiet" | "two" | "rich" | "folded" | "translated";
/** Mounts the page and shows the alert `kind` names. */
async function showLater(kind: Kind) {
	const view = await mount(AlertBaseCase, { props: { scenario: "later", kind } });
	await show(view);
	await expect.poll(() => alerts(view).length).toBeGreaterThan(0);
	return view;
}

describeTargets("alert/alert-base", () => {
	it("alert/deterministic-dom renders the same on every target", async () => {
		for (const scenario of ["full", "message", "heading", "types", "levels", "assertive", "slot"]) {
			const view = await mountScenario(AlertBaseCase, scenario);
			await view.expectParity(scenario);
			expect(alerts(view).length).toBeGreaterThan(0);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("alert/deterministic-dom renders only the parts it's given, in a fixed order, with no ids", async () => {
		const expected = {
			full: ["icon", "content", "type", "heading", "body", "actions", "close"],
			message: ["icon", "content", "body"],
			heading: ["icon", "content", "type", "heading"],
		};
		for (const [scenario, names] of Object.entries(expected)) {
			const view = await mountScenario(AlertBaseCase, scenario);
			expect(parts(alert(view)), scenario).toEqual(names);
			expect(alert(view).querySelectorAll("[id]")).toHaveLength(0);
			await view.unmount();
		}
	});

	it("alert/data-attributes mirrors its type as data-type, info by default", async () => {
		const view = await mountScenario(AlertBaseCase, "message");
		expect(alert(view).getAttribute("data-type")).toBe("info");
		await view.unmount();
		const types = await mountScenario(AlertBaseCase, "types");
		expect(alerts(types).map((element) => element.dataset.type)).toEqual([
			"info",
			"success",
			"warning",
			"error",
		]);
	});

	it("alert/type-not-color draws a different shape for each type, hidden from screen readers", async () => {
		const view = await mountScenario(AlertBaseCase, "types");
		const icons = alerts(view).map((element) => part(element, "icon")!);
		expect(icons.map((icon) => icon.getAttribute("aria-hidden"))).toEqual(Array(4).fill("true"));
		expect(new Set(icons.map((icon) => icon.querySelector("path")!.getAttribute("d"))).size).toBe(
			4,
		);
	});

	it("alert/type-said says every type but info before the text, in the word it's given", async () => {
		const view = await mountScenario(AlertBaseCase, "types");
		expect(alerts(view).map((element) => part(element, "content")!.textContent)).toEqual([
			"Heading",
			"Success: Heading",
			"Warning: Heading",
			"Fehler: Heading",
		]);
	});

	it("alert/heading-optional has a paragraph for a heading, until it's given a level", async () => {
		const view = await mountScenario(AlertBaseCase, "heading");
		expect(part(alert(view), "heading")!.localName).toBe("p");
		await view.unmount();
		const levels = await mountScenario(AlertBaseCase, "levels");
		expect(alerts(levels).map((element) => part(element, "heading")!.localName)).toEqual([
			"h2",
			"h3",
			"h4",
			"h5",
			"h6",
		]);
	});

	it("alert/quiet-by-default has no live role, whatever its type", async () => {
		const view = await mountScenario(AlertBaseCase, "types");
		expect(view.container.querySelector("[role], [aria-live]")).toBeNull();
	});

	it("alert/quiet-by-default says nothing as it appears", interactive, async () => {
		const view = await showLater("quiet");
		await pause(SETTLED);
		expect(heard()).toEqual([]);
		expect(view.container.querySelector("[role], [aria-live]")).toBeNull();
	});

	it(
		"alert/announce-polite says its type, heading and message once, and never its buttons",
		interactive,
		async () => {
			const view = await showLater("polite");
			await expect.poll(heard).toEqual(["Success: Payment received. Your plan is active."]);
			expect(view.container.querySelector("[role], [aria-live]")).toBeNull();
			// A change to one that's showing isn't announced: a new message is a new alert.
			await userEvent.click(view.getByRole("button", { name: "Change" }));
			await expect.poll(() => part(alert(view), "heading")!.textContent).toBe("Payment confirmed");
			await pause(SETTLED);
			expect(heard()).toHaveLength(1);
		},
	);

	it(
		"alert/announce-polite waits for a region the alert or a Button only just added",
		interactive,
		async () => {
			// Show is the page's own button, and Check a Button, which adds the region as it's pressed.
			for (const name of ["Show", "Check"]) {
				const added = new Map<string, number>();
				const observer = new MutationObserver((records) => {
					for (const { addedNodes, target } of records) {
						for (const node of addedNodes) {
							if (node === document.querySelector("[data-inkline-announcer]")) {
								added.set("region", performance.now());
							} else if ((target as HTMLElement).hasAttribute("data-inkline-announcer")) {
								added.set("message", performance.now());
							}
						}
					}
				});
				observer.observe(document.body, { childList: true, subtree: true });
				const view = await mount(AlertBaseCase, { props: { scenario: "later", kind: "polite" } });
				await userEvent.click(view.getByRole("button", { name }));
				await expect.poll(heard).toHaveLength(1);
				observer.disconnect();
				// A timer may fire a moment early by the page's clock, which is coarser than its own.
				expect(added.get("message")! - added.get("region")!, name).toBeGreaterThanOrEqual(95);
				await view.unmount();
				await expect.poll(() => document.querySelector("[data-inkline-announcer]")).toBeNull();
			}
		},
	);

	it("alert/announce-polite says two that appear at once, in order", interactive, async () => {
		await showLater("two");
		await expect.poll(heard).toEqual(["Payment received.", "3 files uploaded."]);
	});

	it("alert/announce-polite says the type in the word it's given", interactive, async () => {
		await showLater("translated");
		await expect.poll(heard).toEqual(["خطأ: فشل الدفع."]);
	});

	it(
		"alert/announce-polite reads blocks as sentences, an image by its alt, and only what's visible",
		interactive,
		async () => {
			await showLater("rich");
			await expect
				.poll(heard)
				.toEqual([
					"Error: Couldn't import 2 files. Fix these files: report.csv. notes.txt. Or skip them? Pay with Visa.",
				]);
		},
	);

	it(
		"alert/announce-polite leaves out what's folded in a closed <details>, and not its summary",
		interactive,
		async () => {
			await showLater("folded");
			await expect
				.poll(heard)
				.toEqual(["Error: Import failed. What happened. What to do. Add one."]);
		},
	);

	it("frees the live region once a polite alert leaves", interactive, async () => {
		const view = await showLater("polite");
		await expect.poll(heard).toHaveLength(1);
		await show(view);
		await expect.poll(() => document.querySelector("[data-inkline-announcer]")).toBeNull();
	});

	it("alert/announce-assertive puts role=alert on its text, without its buttons", async () => {
		const view = await mountScenario(AlertBaseCase, "assertive");
		const live = view.container.querySelectorAll('[role="alert"]');
		expect(live).toHaveLength(1);
		expect(live[0]).toBe(part(alert(view), "content"));
		expect(live[0]!.textContent).toBe("Error: You're offlineChanges won't be saved.");
		expect(live[0]!.querySelector("button")).toBeNull();
	});

	it(
		"alert/announce-assertive isn't said a second time through the polite region",
		interactive,
		async () => {
			const view = await showLater("assertive");
			await expect.element(view.getByRole("alert")).toBeVisible();
			await pause(SETTLED);
			expect(heard()).toEqual([]);
		},
	);

	it("alert/no-focus leaves focus where it was as it appears", interactive, async () => {
		for (const kind of ["polite", "assertive"] as const) {
			const view = await mount(AlertBaseCase, { props: { scenario: "later", kind } });
			const button = view.container.querySelector("button")!;
			button.focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => alerts(view).length).toBe(1);
			await pause(SETTLED);
			expect(document.activeElement).toBe(button);
			await view.unmount();
		}
	});

	it("alert/no-timeout sets no timer that could close it", interactive, async () => {
		const timers = vi.spyOn(window, "setTimeout");
		const view = await showLater("polite");
		await expect.poll(heard).toHaveLength(1);
		const run = timers.mock.calls.filter(([, ms = 0]) => ms >= 1000).map(([callback]) => callback);
		// The one long timer is the live region's, which takes the message out of it again.
		expect(run).toHaveLength(1);
		(run[0] as () => void)();
		expect(heard()).toEqual([]);
		expect(alerts(view)).toHaveLength(1);
	});

	it(
		"alert/close-button comes last, after the actions, and fires close with Enter and Space",
		interactive,
		async () => {
			const view = await mountScenario(AlertBaseCase, "full");
			view.container.querySelector("button")!.focus();
			await userEvent.tab();
			expect(document.activeElement).toBe(alert(view).querySelector("a"));
			await userEvent.tab();
			expect(document.activeElement).toBe(part(alert(view), "close"));
			await userEvent.keyboard("{Enter}");
			await userEvent.keyboard(" ");
			await expect.poll(() => view.emitted("close")).toHaveLength(2);
		},
	);

	it(
		"alert/stateless stays after Close and Escape, until the app removes it",
		interactive,
		async () => {
			const view = await mountScenario(AlertBaseCase, "full");
			await userEvent.click(view.getByRole("button", { name: "Close payment error" }));
			await expect.poll(() => view.emitted("close")).toHaveLength(1);
			await userEvent.keyboard("{Escape}");
			await pause(SETTLED);
			expect(view.emitted("close")).toHaveLength(1);
			expect(alerts(view)).toHaveLength(1);
		},
	);

	it("alert/role-and-name finds its actions and its close button by role and name", async () => {
		const view = await mountScenario(AlertBaseCase, "full");
		await expect.element(view.getByRole("link", { name: "Change card" })).toBeVisible();
		const close = view.getByRole("button", { name: "Close payment error" });
		await expect.element(close).toBeVisible();
		// It never submits a form around the alert.
		await expect.element(close).toHaveAttribute("type", "button");
	});

	it("alert/native-attributes puts attributes and classes on its root", async () => {
		const view = await mountScenario(AlertBaseCase, "full");
		const root = alert(view);
		expect(root.id).toBe("mine");
		expect([...root.classList]).toEqual(["mine"]);
		expect(root.getAttribute("tabindex")).toBe("-1");
		await expect.element(view.getByRole("group", { name: "Payment" })).toBeVisible();
	});

	it("alert/native-attributes puts refs and listeners on its root", interactive, async () => {
		const view = await mountScenario(AlertBaseCase, "full");
		await userEvent.click(view.getByRole("button", { name: "Focus" }));
		await expect.poll(() => document.activeElement).toBe(alert(view));
		await expect.poll(() => view.emitted("focus")).toHaveLength(1);
	});

	it("puts a close button of the page's own in the close slot", interactive, async () => {
		const view = await mountScenario(AlertBaseCase, "slot");
		expect(alert(view).querySelectorAll("button")).toHaveLength(1);
		await userEvent.click(view.getByRole("button", { name: "Hide" }));
		await expect.poll(() => view.emitted("close")).toHaveLength(1);
	});

	it(
		"alert/dev-warnings warns in development when there's nothing to read, and says nothing",
		interactive,
		async () => {
			allowConsole(nothingToSay, "The case renders an alert with no text on purpose.");
			await mount(AlertBaseCase, { props: { scenario: "empty" } });
			await expect
				.poll(() => capturedConsole().filter((entry) => nothingToSay.test(entry.message)))
				.toHaveLength(1);
			await pause(SETTLED);
			expect(heard()).toEqual([]);
		},
	);
});
