import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import { afterEach, expect, onTestFinished, vi } from "vitest";

import { holdLongTimers } from "../../announcer/timers";
import TextareaCase from "./TextareaCase.uf.tsx";

// Each message stays in the page's live region for 5 seconds, so one a test leaves behind would show
// in the next test's snapshot. Every test starts with the region empty.
afterEach(() => {
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

const announcer = () => document.querySelector<HTMLElement>("[data-inkline-announcer]");
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Everything the live region says from now until the test ends, in order. Each message is taken out
 * as it arrives, so the region is empty in every capture, however long the test takes to reach it.
 */
function collectAnnouncements(): Array<string> {
	const said: Array<string> = [];
	const observer = new MutationObserver((mutations) => {
		for (const { target, addedNodes } of mutations) {
			if (target !== announcer()) {
				continue;
			}
			for (const message of addedNodes) {
				said.push(message.textContent ?? "");
				message.parentNode?.removeChild(message);
			}
		}
	});
	// The region joins the page only once a count changes, so this watches the whole page.
	observer.observe(document.body, { childList: true, subtree: true });
	onTestFinished(() => observer.disconnect());
	return said;
}

describeTargets("textarea/textarea", () => {
	it("textarea/role-and-name renders a native textarea found by its role and label", async () => {
		const view = await mountScenario(TextareaCase, "default");
		await view.expectParity("default");
		const control = view.getByRole("textbox", { name: "Message" });
		expect(control.element().tagName).toBe("TEXTAREA");
		expect(control.element().getAttribute("data-slot")).toBe("control");
		await expect.element(control).toHaveValue("");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("renders the bound model's value", async () => {
		const view = await mountScenario(TextareaCase, "filled");
		await view.expectParity("filled");
		await expect
			.element(view.getByRole("textbox", { name: "Message" }))
			.toHaveValue("Could we move our call to Friday?");
	});

	it(
		"textarea/controllable writes the model as people type",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "default");
			await view.expectParity("default-2");
			await view.user.fill(view.getByRole("textbox", { name: "Message" }), "See you on Friday");
			await view.expectParity("typed");
			await expect.element(view.getByRole("status")).toHaveTextContent("See you on Friday");
			expect(view.emitted("input").at(-1)).toEqual(["See you on Friday"]);
		},
	);

	it("textarea/min-rows shows 3 rows by default", async () => {
		const view = await mountScenario(TextareaCase, "default");
		await view.expectParity("default-3");
		const control = view.getByRole("textbox", { name: "Message" }).element();
		expect(control.getAttribute("rows")).toBe("3");
		expect(control.closest("[data-size]")?.getAttribute("data-rows")).toBe("3");
	});

	it("textarea/min-rows shows the rows it's given", async () => {
		const view = await mountScenario(TextareaCase, "rows");
		await view.expectParity("rows");
		const control = view.getByRole("textbox", { name: "Message" }).element();
		expect(control.getAttribute("rows")).toBe("5");
		expect(control.closest("[data-size]")?.getAttribute("data-rows")).toBe("5");
	});

	it("textarea/disabled-inert disables the control", async () => {
		const view = await mountScenario(TextareaCase, "disabled");
		await view.expectParity("disabled");
		const control = view.getByRole("textbox", { name: "Message" });
		await expect.element(control).toBeDisabled();
		await expect.element(control).toBeRequired();
	});

	it(
		"textarea/disabled-inert keeps a disabled textarea out of the tab order and its form's data",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "form");
			await view.expectParity("form-tab");
			await view.user.click(view.getByRole("textbox", { name: "Notes" }));
			await view.user.tab();
			await view.expectParity("form-tabbed");
			await expect.element(view.getByRole("button", { name: "Send" })).toHaveFocus();
			const form = view.getByRole("form", { name: "Feedback" }).element() as HTMLFormElement;
			expect(new FormData(form).has("draft")).toBe(false);
		},
	);

	it(
		"marks a read-only control and keeps its value as people type",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "readonly");
			await view.expectParity("readonly");
			const control = view.getByRole("textbox", { name: "Message" });
			await expect.element(control).toHaveAttribute("readonly");
			await view.user.type(control, "x");
			await view.expectParity("readonly-typed");
			await expect.element(control).toHaveValue("Payment is due within 30 days.");
			expect(view.emitted("input")).toEqual([]);
		},
	);

	it("textarea/form-control sends its text under its name, bound or not", async () => {
		const view = await mountScenario(TextareaCase, "form");
		await view.expectParity("form");
		const form = view.getByRole("form", { name: "Feedback" }).element() as HTMLFormElement;
		const data = new FormData(form);
		expect(data.get("message")).toBe("Hello");
		expect(data.get("notes")).toBe("");
	});

	it(
		"textarea/form-control sends what people type in an unbound textarea, and textarea/keyboard moves focus on with Tab",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "form");
			await view.expectParity("form-2");
			await view.user.click(view.getByRole("textbox", { name: "Message" }));
			await view.user.tab();
			await expect.element(view.getByRole("textbox", { name: "Notes" })).toHaveFocus();
			await view.user.keyboard("Call me");
			await view.expectParity("form-typed");
			const form = view.getByRole("form", { name: "Feedback" }).element() as HTMLFormElement;
			expect(new FormData(form).get("notes")).toBe("Call me");
		},
	);

	it(
		"textarea/enter-new-line starts a new line on Enter and never submits the form",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "form");
			await view.expectParity("form-3");
			const control = view.getByRole("textbox", { name: "Message" });
			await view.user.click(control);
			await view.user.keyboard("{End}{Enter}there");
			await view.expectParity("form-entered");
			await expect.element(control).toHaveValue("Hello\nthere");
			expect(view.emitted("submit")).toEqual([]);
		},
	);

	it("textarea/no-truncation never sets maxlength", async () => {
		const view = await mountScenario(TextareaCase, "count-over");
		await view.expectParity("count-over");
		const control = view.getByRole("textbox", { name: "Bio" });
		await expect.element(control).not.toHaveAttribute("maxlength");
		await expect.element(control).toHaveValue("Hello Ada, hi!");
	});

	it(
		"textarea/no-truncation lets people type past the limit",
		{ requires: ["interactivity"] },
		async () => {
			// Held, so the count isn't announced before the capture.
			holdLongTimers();
			const view = await mountScenario(TextareaCase, "count-at");
			await view.expectParity("count-at-2");
			const control = view.getByRole("textbox", { name: "Bio" });
			await view.user.type(control, "!!");
			await view.expectParity("count-typed-over");
			await expect.element(control).toHaveValue("Hello Ada!!!");
			await expect.element(control).toHaveAttribute("aria-invalid", "true");
		},
	);

	it("textarea/count says how many characters are left, described beside the consumer's description", async () => {
		const view = await mountScenario(TextareaCase, "count-under");
		await view.expectParity("count-under");
		const control = view.getByRole("textbox", { name: "Bio" });
		const count = document.getElementById("bio-count");
		expect(count?.getAttribute("data-slot")).toBe("count");
		expect(count?.textContent).toBe("5 characters left");
		expect(count?.hasAttribute("data-over-limit")).toBe(false);
		await expect.element(control).toHaveAttribute("aria-describedby", "bio-hint bio-count");
		await expect
			.element(control)
			.toHaveAccessibleDescription("Up to 10 characters 5 characters left");
		await expect.element(control).not.toHaveAttribute("aria-invalid");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it(
		"textarea/count follows a form reset back to the first value, and drops aria-invalid",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "reset");
			await view.expectParity("reset");
			const bio = view.getByRole("textbox", { name: "Bio" });
			const notes = view.getByRole("textbox", { name: "Notes" });
			const said = collectAnnouncements();
			// Each text goes in as one input. Typed key by key, a pause between two keys on a busy machine
			// would announce the count so far as well.
			await view.user.fill(bio, "Hello Ada, hi!");
			// Both counts are over the limit, so each is announced once, a pause after its input. Bio's is
			// checked on its own first, so one said twice can't pass for Notes'.
			await expect.poll(() => said, { timeout: 3000 }).toEqual(["4 characters too many"]);
			await view.user.fill(notes, "Hello Ada, hi!");
			await expect
				.poll(() => said, { timeout: 3000 })
				.toEqual(["4 characters too many", "4 characters too many"]);
			await view.expectParity("reset-over");
			await expect.element(bio).toHaveAttribute("aria-invalid", "true");
			await expect.element(notes).toHaveAttribute("aria-invalid", "true");
			await view.user.click(view.getByRole("button", { name: "Clear" }));
			await expect.element(bio).toHaveValue("Hello");
			await expect.element(notes).toHaveValue("");
			await expect.element(bio).not.toHaveAttribute("aria-invalid");
			await expect.element(notes).not.toHaveAttribute("aria-invalid");
			await expect.element(view.locator.getByText("5 characters left")).toBeInTheDocument();
			await expect.element(view.locator.getByText("10 characters left")).toBeInTheDocument();
			expect(view.locator.element().querySelector("output")?.textContent).toBe("Hello");
			await view.expectParity("reset-done");
			// The reset itself says nothing. The captures can't show it, since their region is always empty.
			expect(said).toEqual(["4 characters too many", "4 characters too many"]);
		},
	);

	it(
		"textarea/count keeps the text, the model and the count when the page cancels a reset",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "reset-cancelled");
			await view.expectParity("reset-cancelled");
			const bio = view.getByRole("textbox", { name: "Bio" });
			await view.user.type(bio, " Ada");
			// 9 of 10 is near the limit, so the count is announced a pause after the last keystroke.
			// Waiting for it keeps both captures from racing that timer.
			await expect.poll(() => announcer()?.textContent, { timeout: 3000 }).toBe("1 character left");
			await view.expectParity("reset-cancelled-typed");
			await view.user.click(view.getByRole("button", { name: "Clear" }));
			await pause(100);
			await expect.element(bio).toHaveValue("Hello Ada");
			await expect.element(view.locator.getByText("1 character left")).toBeInTheDocument();
			expect(view.locator.element().querySelector("output")?.textContent).toBe("Hello Ada");
			expect(announcer()?.textContent).toBe("1 character left");
			await view.expectParity("reset-cancelled-done");
		},
	);

	it("textarea/count says none are left at the limit, and stays valid", async () => {
		const view = await mountScenario(TextareaCase, "count-at");
		await view.expectParity("count-at");
		expect(document.getElementById("bio-count")?.textContent).toBe("0 characters left");
		await expect
			.element(view.getByRole("textbox", { name: "Bio" }))
			.not.toHaveAttribute("aria-invalid");
	});

	it("textarea/count says how many too many over the limit, and sets aria-invalid", async () => {
		const view = await mountScenario(TextareaCase, "count-over");
		await view.expectParity("count-over-2");
		const count = document.getElementById("bio-count");
		expect(count?.textContent).toBe("4 characters too many");
		expect(count?.hasAttribute("data-over-limit")).toBe(true);
		await expect
			.element(view.getByRole("textbox", { name: "Bio" }))
			.toHaveAttribute("aria-invalid", "true");
	});

	it(
		"textarea/count counts code points and says one character in the singular",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "count-under");
			const control = view.getByRole("textbox", { name: "Bio" }).element() as HTMLTextAreaElement;
			// Typed as an input event rather than through `view.user`, so the emoji never reaches a
			// capture, whose font audit allows only the bundled fonts. The family emoji is five code
			// points: three people and two joiners. The prototype's setter is the one React tracks.
			const setValue = Object.getOwnPropertyDescriptor(
				HTMLTextAreaElement.prototype,
				"value",
			)!.set!;
			const input = async (text: string) => {
				setValue.call(control, text);
				control.dispatchEvent(new Event("input", { bubbles: true }));
				await expect.poll(() => view.getByRole("status").element().textContent).toBe(text);
			};
			await input("Hi 👨‍👩‍👧");
			expect(document.getElementById("bio-count")?.textContent).toBe("2 characters left");
			await input("Hi 👨‍👩‍👧!");
			expect(document.getElementById("bio-count")?.textContent).toBe("1 character left");
			await input("Hello");
			await view.expectParity("count-under-2");
		},
	);

	it(
		"textarea/deterministic-dom changes attributes, never elements, as it goes over the limit",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "count-at");
			await view.expectParity("count-at-3");
			const control = view.getByRole("textbox", { name: "Bio" }).element();
			const count = document.getElementById("bio-count");
			await view.user.type(view.getByRole("textbox", { name: "Bio" }), "?");
			await view.expectParity("count-typed-one-over");
			expect(view.getByRole("textbox", { name: "Bio" }).element()).toBe(control);
			expect(document.getElementById("bio-count")).toBe(count);
			expect(count?.textContent).toBe("1 character too many");
		},
	);

	it(
		"textarea/announce-count announces the count once people pause near the limit, not on every keystroke",
		{ requires: ["interactivity"] },
		async () => {
			const timers = holdLongTimers();
			const view = await mountScenario(TextareaCase, "count-under");
			await view.expectParity("count-under-3");
			const control = view.getByRole("textbox", { name: "Bio" });
			await view.user.type(control, "!!!");
			// Ready once the text changes, and quiet mid-typing.
			expect(announcer()?.getAttribute("role")).toBe("status");
			expect(announcer()?.textContent).toBe("");
			await view.expectParity("count-typed-near");
			timers.advance(1000);
			await expect
				.poll(() => announcer()?.textContent, { timeout: 3000 })
				.toBe("2 characters left");
			expect(announcer()?.childElementCount).toBe(1);
		},
	);

	it(
		"textarea/announce-count announces in an open dialog",
		{ requires: ["interactivity"] },
		async () => {
			const timers = holdLongTimers();
			const view = await mount(TextareaCase, { props: { scenario: "dialog" } });
			const dialog = view.container.querySelector("dialog")!;
			dialog.showModal();
			await view.user.type(view.getByRole("textbox", { name: "Bio" }), "12345678");
			await view.expectParity("dialog-typed");
			expect(dialog.contains(announcer())).toBe(true);
			timers.advance(1000);
			await expect
				.poll(() => announcer()?.textContent, { timeout: 3000 })
				.toBe("2 characters left");
			expect(dialog.contains(announcer())).toBe(true);
		},
	);

	it(
		"textarea/announce-count says nothing again when the count is what it last said",
		{ requires: ["interactivity"] },
		async () => {
			const timers = holdLongTimers();
			const view = await mountScenario(TextareaCase, "count-under");
			await view.expectParity("count-under-5");
			const control = view.getByRole("textbox", { name: "Bio" });
			await view.user.type(control, "!!!");
			await view.expectParity("count-typed-near-2");
			timers.advance(1000);
			await expect
				.poll(() => announcer()?.textContent, { timeout: 3000 })
				.toBe("2 characters left");
			const said = announcer()?.firstElementChild;
			await view.user.type(control, "?{Backspace}");
			await view.expectParity("count-retyped-near");
			timers.advance(1500);
			// A wrong message could still wait for the region to settle, which takes 100 ms.
			await pause(300);
			expect(announcer()?.firstElementChild).toBe(said);
			expect(announcer()?.childElementCount).toBe(1);
		},
	);

	it(
		"textarea/announce-count announces nothing while the text is far from the limit",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "count-under");
			await view.expectParity("count-under-4");
			await view.user.fill(view.getByRole("textbox", { name: "Bio" }), "Hi");
			await view.expectParity("count-filled-far");
			await pause(1500);
			expect(announcer()?.textContent).toBe("");
		},
	);

	it("textarea/invalid-state sets aria-invalid only while asked to, described by its error", async () => {
		const view = await mountScenario(TextareaCase, "invalid");
		await view.expectParity("invalid");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const invalid = view.getByRole("textbox", { name: "Reason for return" });
		await expect.element(invalid).toHaveAttribute("aria-invalid", "true");
		await expect
			.element(invalid)
			.toHaveAccessibleDescription("Enter a reason for returning the item");
		await expect
			.element(view.getByRole("textbox", { name: "Comment" }))
			.not.toHaveAttribute("aria-invalid");
	});

	it("textarea/data-attributes mirrors size, rows, autoGrow, maxRows and limit on the root, and maxRows only there", async () => {
		const view = await mountScenario(TextareaCase, "data");
		await view.expectParity("data");
		const comment = view.getByRole("textbox", { name: "Comment" }).element();
		const root = comment.closest("[data-size]") as HTMLElement;
		expect(root.getAttribute("data-size")).toBe("md");
		expect(root.getAttribute("data-rows")).toBe("2");
		expect(root.getAttribute("data-auto-grow")).toBe("");
		expect(root.getAttribute("data-max-rows")).toBe("6");
		expect(comment.hasAttribute("data-max-rows")).toBe(false);
		expect(root.getAttribute("data-limit")).toBe("100");
		expect(root.querySelector("[data-slot='count']")?.textContent).toBe("100 characters left");
		const notes = view
			.getByRole("textbox", { name: "Notes" })
			.element()
			.closest("[data-size]") as HTMLElement;
		expect(notes.hasAttribute("data-auto-grow")).toBe(false);
		expect(notes.hasAttribute("data-max-rows")).toBe(false);
		expect(notes.hasAttribute("data-limit")).toBe(false);
		expect(notes.querySelector("[data-slot='count']")).toBeNull();
	});

	it("textarea/shared-vocabulary gives each of the five sizes the Input's min-height in rem", async () => {
		const view = await mountScenario(TextareaCase, "sizes");
		await view.expectParity("sizes");
		// The test page loads no styles, so the recipe's classes stand in for the field's size.
		const sizes = [
			["Extra small", "xs", "1.5rem"],
			["Small", "sm", "2rem"],
			["Medium", "md", "2.25rem"],
			["Large", "lg", "2.5rem"],
			["Extra large", "xl", "3rem"],
		] as const;
		for (const [name, size, height] of sizes) {
			const root = view
				.getByRole("textbox", { name })
				.element()
				.closest("[data-size]") as HTMLElement;
			expect(root.getAttribute("data-size"), name).toBe(size);
			expect(root.classList, name).toContain(`_min-height:[${height}]`);
		}
	});

	it("textarea/control-attributes puts a consumer's attributes on the <textarea>, and its class and style on the root", async () => {
		const view = await mountScenario(TextareaCase, "rest");
		await view.expectParity("rest");
		const control = view.getByRole("textbox", { name: "Message" }).element() as HTMLElement;
		expect(control.getAttribute("data-test")).toBe("message");
		expect(control.getAttribute("title")).toBe("Your message");
		expect(control.classList).not.toContain("wide");
		expect(control.style.marginTop).toBe("");
		const root = control.closest("[data-size]") as HTMLElement;
		expect(root.classList).toContain("wide");
		expect(root.classList).toContain("textarea");
		expect(root.style.marginTop).toBe("4px");
		expect(root.hasAttribute("data-test")).toBe(false);
		expect(root.hasAttribute("title")).toBe(false);
	});

	it(
		"textarea/control-attributes gives a consumer's ref the <textarea>",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "rest");
			await view.expectParity("rest-2");
			await view.user.click(view.getByRole("button", { name: "Focus the textarea" }));
			await view.expectParity("rest-focused");
			await expect.element(view.getByRole("textbox", { name: "Message" })).toHaveFocus();
		},
	);

	it(
		"textarea/control-attributes runs a consumer's input listener beside the bound model",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(TextareaCase, "rest");
			await view.expectParity("rest-3");
			await view.user.type(view.getByRole("textbox", { name: "Message" }), "Hi");
			await view.expectParity("rest-typed");
			await expect.element(view.getByRole("status")).toHaveTextContent("Hi");
			expect(view.emitted("native")).toEqual([["input on textarea"], ["input on textarea"]]);
		},
	);

	it(
		"textarea/auto-grow grows with its text up to maxRows where field-sizing isn't supported",
		{ requires: ["interactivity"] },
		async () => {
			// Chromium supports `field-sizing`, so the test takes it away.
			const supports = vi.spyOn(CSS, "supports").mockReturnValue(false);
			try {
				const view = await mountScenario(TextareaCase, "grow");
				await view.expectParity("grow");
				const control = view.getByRole("textbox", { name: "Comment" });
				const el = control.element() as HTMLTextAreaElement;
				const one = el.clientHeight;
				await view.user.fill(control, "One\nTwo");
				await expect.poll(() => el.clientHeight).toBeGreaterThan(one);
				await view.user.fill(control, "1\n2\n3\n4\n5\n6\n7\n8");
				await expect.poll(() => el.scrollHeight).toBeGreaterThan(el.clientHeight);
				const capped = el.clientHeight;
				await view.user.fill(control, "1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12");
				await view.expectParity("grow-capped");
				expect(el.clientHeight).toBe(capped);
				expect(el.getAttribute("rows")).toBe("1");
			} finally {
				supports.mockRestore();
			}
		},
	);

	it(
		"textarea/auto-grow stops growing at maxRows through field-sizing, from the root's data-max-rows",
		{ requires: ["interactivity"] },
		async () => {
			// The test page loads no styles, so this test brings in the stylesheet, whose
			// `field-sizing` and `max-height` it checks, and takes it out again after. Chromium
			// supports `field-sizing` and typed `attr()`.
			await import("virtual:styleframe.css");
			const sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
			expect(sheet).not.toBeNull();
			try {
				const view = await mountScenario(TextareaCase, "grow");
				const el = view.getByRole("textbox", { name: "Comment" }).element() as HTMLTextAreaElement;
				expect(getComputedStyle(el).getPropertyValue("field-sizing")).toBe("content");
				expect(getComputedStyle(el).maxHeight).not.toBe("none");
				// Typed as an input event rather than through `view.user`, so the steps leave no trace
				// for a capture to compare. The prototype's setter is the one React tracks.
				const setValue = Object.getOwnPropertyDescriptor(
					HTMLTextAreaElement.prototype,
					"value",
				)!.set!;
				const input = async (text: string) => {
					setValue.call(el, text);
					el.dispatchEvent(new Event("input", { bubbles: true }));
					await expect.poll(() => el.value).toBe(text);
				};
				await input("1");
				const one = el.clientHeight;
				await input("1\n2");
				await expect.poll(() => el.clientHeight).toBeGreaterThan(one);
				await input("1\n2\n3\n4\n5\n6\n7\n8");
				await expect.poll(() => el.scrollHeight).toBeGreaterThan(el.clientHeight);
				const capped = el.clientHeight;
				await input("1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12");
				expect(el.clientHeight).toBe(capped);
			} finally {
				sheet?.remove();
			}
		},
	);

	it(
		"textarea/dev-warnings stays quiet for a textarea named by a label with text",
		{ requires: ["interactivity"] },
		async () => {
			await mountScenario(TextareaCase, "label");
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toEqual([]);
		},
	);

	it(
		"textarea/dev-warnings stays quiet for a textarea named by its aria-label",
		{ requires: ["interactivity"] },
		async () => {
			await mountScenario(TextareaCase, "aria-label");
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toEqual([]);
		},
	);

	it(
		"textarea/dev-warnings stays quiet for a textarea named by aria-labelledby",
		{ requires: ["interactivity"] },
		async () => {
			await mountScenario(TextareaCase, "labelledby");
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toEqual([]);
		},
	);

	it(
		"textarea/dev-warnings warns in development when it has a limit but no id",
		{ requires: ["interactivity"] },
		async () => {
			const warning = /\[ITextarea\] has a limit but no id/;
			allowConsole(warning, "The case renders a counted textarea with no id on purpose.");
			const view = await mountScenario(TextareaCase, "limit-no-id");
			await view.expectParity("limit-no-id");
			await expect
				.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
				.toHaveLength(1);
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toHaveLength(1);
		},
	);
});
