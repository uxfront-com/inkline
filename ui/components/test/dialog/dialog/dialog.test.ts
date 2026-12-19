import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import {
	CLOSE_REQUEST,
	closeDialog,
	closeRequest,
	connectDialog,
	disconnectDialog,
	openDialog,
} from "../../../src/components/dialog/modal";
import DialogCase from "./DialogCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe hides a closed dialog and sizes an open one. Spec
// files share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

/** What a test adds to the page, which has to leave with it. */
const added: Array<() => void> = [];
afterEach(() => {
	for (const remove of added.splice(0)) {
		remove();
	}
	// Each message stays in the page's live region for 5 seconds, so one a test leaves behind would
	// show in the next test's snapshot.
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

type Page = Pick<View, "container">;
const dialogs = (view: Page) => [...view.container.querySelectorAll("dialog")];
const dialog = (view: Page) => dialogs(view)[0]!;
const slot = (view: Page, name: string) =>
	dialog(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);
const byId = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`:is(button, input)#${id}`)!;
const focused = () => document.activeElement;
/** Enough for a dialog that was going to ask or to close to have done it. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

/** Opens the dialog from its button, as people do. */
async function open(view: Page) {
	byId(view, "opener").focus();
	await userEvent.keyboard("{Enter}");
	await expect.poll(() => dialog(view).matches(":modal")).toBe(true);
}

/** Presses at one point and lets go at another, each on what's under it. */
function press(from: [number, number], to = from) {
	const at = ([clientX, clientY]: [number, number], type: string) =>
		document
			.elementFromPoint(clientX, clientY)!
			.dispatchEvent(
				new MouseEvent(type, { clientX, clientY, bubbles: true, cancelable: true, composed: true }),
			);
	at(from, "mousedown");
	at(to, "mouseup");
	// The browser clicks the closest element around both.
	at(to, "click");
}

/** A point on the backdrop, and one on the panel. */
const BACKDROP: [number, number] = [4, 4];
function panel(view: Page): [number, number] {
	const { left, top } = slot(view, "title")!.getBoundingClientRect();
	return [left + 2, top + 2];
}

/** A native dialog connected with no component around it, and what it asks. */
function connect(html: string) {
	const element = document.createElement("dialog");
	element.innerHTML = html;
	document.body.append(element);
	connectDialog(element);
	const asked: Array<string> = [];
	element.addEventListener(CLOSE_REQUEST, (event) => {
		const { reason, value } = closeRequest(event);
		asked.push(`${reason}:${value}`);
	});
	added.push(() => {
		disconnectDialog(element);
		element.remove();
	});
	return { element, asked };
}

describeTargets("dialog/dialog", () => {
	it("dialog/deterministic-dom renders its parts in order, with ids made from its own", async () => {
		const view = await mountScenario(DialogCase, "default");
		const element = dialog(view);
		expect(element.id).toBe("profile");
		expect(slot(view, "title")?.id).toBe("profile-title");
		expect(slot(view, "description")?.id).toBe("profile-description");
		const parts = [...element.querySelectorAll("[data-slot]")].map((part) =>
			part.getAttribute("data-slot"),
		);
		expect(parts.filter((part) => part !== "label" && part !== "leading")).toEqual([
			"header",
			"title",
			"close",
			"description",
			"body",
			"actions",
		]);
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["default", "alert", "bare", "options"]) {
			const view = await mountScenario(DialogCase, scenario);
			await view.expectParity(scenario);
			expect(dialog(view).open).toBe(false);
			await view.unmount();
		}
	});

	it("dialog/deterministic-dom changes no element as it opens", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		const before = [...dialog(view).querySelectorAll("*")];
		await open(view);
		await view.expectParity("open");
		for (const element of before) {
			expect(dialog(view).contains(element)).toBe(true);
		}
	});

	it("dialog/data-attributes mirrors its size", async () => {
		const view = await mountScenario(DialogCase, "default");
		expect(dialog(view).getAttribute("data-size")).toBe("md");
		await view.unmount();
		const large = await mountScenario(DialogCase, "options");
		expect(dialog(large).getAttribute("data-size")).toBe("lg");
	});

	it("dialog/root-attributes puts classes and attributes on the dialog", async () => {
		const view = await mountScenario(DialogCase, "default");
		expect(dialog(view).classList.contains("dialog")).toBe(true);
		expect(dialog(view).classList.contains("wide")).toBe(true);
		expect(dialog(view).getAttribute("data-testid")).toBe("profile-dialog");
		expect(dialog(view).hasAttribute("title")).toBe(false);
	});

	it("dialog/hidden-when-closed computes no box and no role while it's closed", async () => {
		const view = await mountScenario(DialogCase, "opened");
		// The server never opens it, and Astro has no client code to.
		if (!dialog(view).open) {
			expect(getComputedStyle(dialog(view)).display).toBe("none");
		}
		await view.unmount();
		const closed = await mountScenario(DialogCase, "default");
		expect(dialog(closed).hasAttribute("open")).toBe(false);
		expect(getComputedStyle(dialog(closed)).display).toBe("none");
		expect(closed.getByRole("dialog").query()).toBeNull();
		await expect.element(closed.locator).toHaveNoAxeViolations();
	});

	it(
		"dialog/native-element opens a native dialog with showModal, in the top layer",
		interactive,
		async () => {
			const view = await mountScenario(DialogCase, "default");
			expect(dialog(view).localName).toBe("dialog");
			await open(view);
			expect(dialog(view).matches(":modal")).toBe(true);
			expect(getComputedStyle(dialog(view)).display).toBe("flex");
		},
	);

	it("dialog/role-and-name is found by its role and title", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		await open(view);
		await expect.element(view.getByRole("dialog", { name: "Edit profile" })).toBeVisible();
		await expect.element(view.locator).toHaveNoAxeViolations();
		await view.unmount();
		const alert = await mountScenario(DialogCase, "alert");
		await open(alert);
		await alert.expectParity("alert-open");
		await expect.element(alert.getByRole("alertdialog", { name: "Delete project?" })).toBeVisible();
		await expect.element(alert.locator).toHaveNoAxeViolations();
	});

	it("dialog/named names it by its title, and writes only an alert dialog's role", async () => {
		const view = await mountScenario(DialogCase, "default");
		expect(dialog(view).getAttribute("aria-labelledby")).toBe("profile-title");
		expect(dialog(view).hasAttribute("role")).toBe(false);
		expect(slot(view, "title")?.localName).toBe("h2");
		await view.unmount();
		const alert = await mountScenario(DialogCase, "alert");
		expect(dialog(alert).getAttribute("role")).toBe("alertdialog");
	});

	it("dialog/described links its description, and nothing when it has none", async () => {
		const view = await mountScenario(DialogCase, "default");
		expect(dialog(view).getAttribute("aria-describedby")).toBe("profile-description");
		await view.unmount();
		const bare = await mountScenario(DialogCase, "bare");
		expect(dialog(bare).hasAttribute("aria-describedby")).toBe(false);
		expect(slot(bare, "description")).toBeNull();
	});

	it("dialog/initial-focus moves to the body's first control", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		await open(view);
		expect(focused()).toBe(byId(view, "name"));
	});

	it("dialog/initial-focus moves to the marked control", interactive, async () => {
		const view = await mount(DialogCase, { props: { scenario: "marked" } });
		await open(view);
		expect(focused()).toBe(byId(view, "email"));
	});

	it("dialog/initial-focus falls back to the close button", interactive, async () => {
		const view = await mountScenario(DialogCase, "bare");
		await open(view);
		expect(focused()).toBe(slot(view, "close"));
	});

	it("dialog/initial-focus skips a control that's hidden", interactive, async () => {
		const { element } = connect(
			'<button>Close</button><div data-slot="body"><button hidden>A</button><button>B</button></div>',
		);
		openDialog(element);
		expect(focused()?.textContent).toBe("B");
	});

	it("dialog/safe-focus moves to an alert dialog's first action", interactive, async () => {
		const view = await mountScenario(DialogCase, "alert");
		await open(view);
		expect(focused()?.textContent?.trim()).toBe("Keep project");
	});

	it("dialog/contain-focus keeps Tab off the page behind it", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		await open(view);
		for (let press = 0; press < 8; press++) {
			await userEvent.tab({ shift: press > 5 });
			// Past the last control, focus goes to the browser, which leaves the body with it.
			expect(dialog(view).contains(focused()) || focused() === document.body).toBe(true);
		}
		byId(view, "opener").focus();
		expect(focused()).not.toBe(byId(view, "opener"));
	});

	it("dialog/return-focus gives focus back to the opener", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		await open(view);
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => dialog(view).open).toBe(false);
		expect(focused()).toBe(byId(view, "opener"));
		await view.expectParity("closed-again");
	});

	it("dialog/return-focus gives it back when it leaves the page open", interactive, async () => {
		const view = await mount(DialogCase, { props: { gone: false } });
		await open(view);
		await view.rerender({ gone: true });
		await view.expectParity("gone");
		expect(dialogs(view)).toHaveLength(0);
		expect(focused()).toBe(byId(view, "opener"));
	});

	it(
		"dialog/return-focus goes back into the first dialog from the second",
		interactive,
		async () => {
			const view = await mount(DialogCase, { props: { scenario: "nested" } });
			await open(view);
			await userEvent.keyboard("{Enter}");
			const [first, second] = dialogs(view);
			await expect.poll(() => second!.matches(":modal")).toBe(true);
			expect(focused()).toBe(byId(view, "sure"));
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => second!.open).toBe(false);
			expect(first!.matches(":modal")).toBe(true);
			expect(focused()).toBe(byId(view, "discard"));
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => first!.open).toBe(false);
			expect(focused()).toBe(byId(view, "opener"));
			// The top dialog alone is asked each time.
			expect(view.emitted("close")).toEqual([
				["second", "escape", ""],
				["first", "escape", ""],
			]);
		},
	);

	it("dialog/escape asks to close, alert dialogs included", interactive, async () => {
		for (const scenario of ["default", "alert"] as const) {
			const view = await mountScenario(DialogCase, scenario);
			await open(view);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => dialog(view).open).toBe(false);
			expect(view.emitted("close")).toEqual([["first", "escape", ""]]);
			await view.unmount();
		}
	});

	it("dialog/escape leaves it to a control that handles it first", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		await open(view);
		const handle = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
			}
		};
		const name = byId(view, "name");
		name.addEventListener("keydown", handle);
		await userEvent.keyboard("{Escape}");
		await settle();
		expect(dialog(view).open).toBe(true);
		expect(view.emitted("close")).toEqual([]);
		name.removeEventListener("keydown", handle);
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => dialog(view).open).toBe(false);
	});

	it("dialog/escape leaves it to a text composition", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		await open(view);
		byId(view, "name").dispatchEvent(
			new KeyboardEvent("keydown", { key: "Escape", isComposing: true, bubbles: true }),
		);
		await settle();
		expect(view.emitted("close")).toEqual([]);
	});

	it(
		"dialog/controllable stays open when its owner refuses, however often",
		interactive,
		async () => {
			const view = await mount(DialogCase, { props: { refuses: true } });
			await open(view);
			for (let asked = 1; asked <= 4; asked++) {
				await userEvent.keyboard("{Escape}");
				await expect.poll(() => view.emitted("close").length).toBe(asked);
			}
			await settle();
			expect(dialog(view).matches(":modal")).toBe(true);
			expect(new Set(view.emitted("close").map(([, reason]) => reason))).toEqual(
				new Set(["escape"]),
			);
		},
	);

	it("dialog/controllable asks on the browser's own close request", interactive, async () => {
		const view = await mount(DialogCase, { props: { refuses: true } });
		await open(view);
		// A file field's own `cancel` bubbles, and asks nothing.
		byId(view, "name").dispatchEvent(new Event("cancel", { bubbles: true, cancelable: true }));
		expect(view.emitted("close")).toEqual([]);
		const cancel = new Event("cancel", { cancelable: true });
		dialog(view).dispatchEvent(cancel);
		expect(cancel.defaultPrevented).toBe(true);
		await expect.poll(() => view.emitted("close")).toEqual([["first", "escape", ""]]);
		expect(dialog(view).open).toBe(true);
	});

	it("dialog/controllable says so when the browser closes it anyway", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		await open(view);
		dialog(view).close();
		await expect.poll(() => view.emitted("close")).toEqual([["first", "closed", ""]]);
		expect(focused()).toBe(byId(view, "opener"));
		// `open` followed, so it opens again.
		await open(view);
	});

	it(
		"dialog/controllable asks once when a close request can't be refused",
		interactive,
		async () => {
			const opener = document.createElement("button");
			document.body.append(opener);
			added.push(() => opener.remove());
			opener.focus();
			const { element, asked } = connect("<button>Save</button>");
			openDialog(element);
			element.dispatchEvent(new Event("cancel", { cancelable: false }));
			element.close();
			await expect.poll(() => asked).toEqual(["closed:"]);
			expect(focused()).toBe(opener);
		},
	);

	it("dialog/controllable follows a script that opens or closes it too", interactive, async () => {
		// Opened by a script first, it's left as it is, where `showModal()` would throw.
		const { element } = connect("<button>Save</button>");
		element.show();
		expect(() => openDialog(element)).not.toThrow();
		element.close();

		// Closed by a script and opened again before the browser says it closed, it's on top once.
		const outer = connect("<button>Edit</button>");
		const inner = connect("<button>Discard</button>");
		openDialog(outer.element);
		openDialog(inner.element);
		inner.element.close();
		openDialog(inner.element);
		closeDialog(inner.element);
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => outer.asked).toEqual(["escape:"]);
	});

	it("dialog/controllable opens once it's in the page", interactive, async () => {
		const view = await mountScenario(DialogCase, "opened");
		await expect.poll(() => dialog(view).matches(":modal")).toBe(true);
		expect(focused()).toBe(byId(view, "name"));
	});

	it("dialog/controllable asks once after it's connected again", interactive, async () => {
		const element = document.createElement("dialog");
		document.body.append(element);
		added.push(() => {
			disconnectDialog(element);
			element.remove();
		});
		const asked: Array<string> = [];
		const connect = () => {
			const signal = connectDialog(element);
			element.addEventListener(CLOSE_REQUEST, () => asked.push("ask"), { signal });
			openDialog(element);
		};
		// What React's Strict Mode does to a component as it mounts.
		connect();
		disconnectDialog(element);
		connect();
		await settle();
		expect(element.matches(":modal")).toBe(true);
		await userEvent.keyboard("{Escape}");
		expect(asked).toEqual(["ask"]);
	});

	it("dialog/close-button asks with its reason, and takes another label", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		await open(view);
		await userEvent.click(slot(view, "close")!);
		await expect.poll(() => dialog(view).open).toBe(false);
		expect(view.emitted("close")).toEqual([["first", "close-button", ""]]);
		await view.unmount();
		const bare = await mountScenario(DialogCase, "bare");
		await open(bare);
		await expect.element(bare.getByRole("button", { name: "Dismiss" })).toBeVisible();
	});

	it("dialog/close-button is a Button named Close, which an alert dialog leaves out", async () => {
		const view = await mountScenario(DialogCase, "default");
		expect(slot(view, "close")?.localName).toBe("button");
		expect(slot(view, "close")?.textContent?.trim()).toBe("Close");
		await view.unmount();
		const alert = await mountScenario(DialogCase, "alert");
		expect(slot(alert, "close")).toBeNull();
	});

	it(
		"dialog/backdrop-dismiss asks when a press starts and ends on the backdrop",
		interactive,
		async () => {
			const view = await mount(DialogCase, { props: { refuses: true } });
			await open(view);
			press(panel(view));
			press(panel(view), BACKDROP);
			press(BACKDROP, panel(view));
			// The `<dialog>` can be what's pressed inside its own box too, like on its border.
			const [clientX, clientY] = panel(view);
			for (const type of ["mousedown", "mouseup", "click"]) {
				dialog(view).dispatchEvent(new MouseEvent(type, { clientX, clientY, bubbles: true }));
			}
			await settle();
			expect(view.emitted("close")).toEqual([]);
			press(BACKDROP);
			await expect.poll(() => view.emitted("close")).toEqual([["first", "backdrop", ""]]);
		},
	);

	it("dialog/backdrop-dismiss forgets a press once it's over", interactive, async () => {
		const view = await mount(DialogCase, { props: { refuses: true } });
		await open(view);
		press(BACKDROP);
		await expect.poll(() => view.emitted("close")).toHaveLength(1);
		// A control that keeps its own press to itself, like a slider dragged out of the panel.
		slot(view, "title")!.addEventListener("mousedown", (event) => event.stopPropagation());
		press(panel(view), BACKDROP);
		await settle();
		expect(view.emitted("close")).toHaveLength(1);
	});

	it("dialog/backdrop-dismiss leaves an alert dialog open", interactive, async () => {
		const view = await mountScenario(DialogCase, "alert");
		await open(view);
		press(BACKDROP);
		await settle();
		expect(view.emitted("close")).toEqual([]);
		expect(dialog(view).open).toBe(true);
	});

	it(
		"dialog/form-actions asks with the button's value, and closes nothing itself",
		interactive,
		async () => {
			const view = await mount(DialogCase, { props: { scenario: "form", refuses: true } });
			await open(view);
			// Whether the dialog kept the browser from closing it. The test page stops every submit too,
			// but only after this.
			const kept: Array<boolean> = [];
			const listen = (event: Event) => kept.push(event.defaultPrevented);
			document.addEventListener("submit", listen);
			added.push(() => document.removeEventListener("submit", listen));
			await userEvent.click(view.getByRole("button", { name: "Keep", exact: true }));
			await expect.poll(() => view.emitted("close")).toEqual([["first", "action", "keep"]]);
			expect(kept).toEqual([true]);
			expect(dialog(view).open).toBe(true);

			// A form its owner refuses to send asks nothing.
			const refuse = (event: Event) => event.preventDefault();
			const form = dialog(view).querySelector("form")!;
			form.addEventListener("submit", refuse);
			await userEvent.click(view.getByRole("button", { name: "Discard" }));
			await settle();
			expect(view.emitted("close")).toHaveLength(1);
			form.removeEventListener("submit", refuse);

			// A button's own method wins over its form's.
			const discard = form.querySelector<HTMLButtonElement>('[value="discard"]')!;
			discard.setAttribute("formmethod", "post");
			document.addEventListener("submit", refuse);
			added.push(() => document.removeEventListener("submit", refuse));
			await userEvent.click(discard);
			await settle();
			expect(view.emitted("close")).toHaveLength(1);
			expect(kept.at(-1)).toBe(false);
		},
	);

	it("dialog/form-actions asks only the dialog the form is in", interactive, async () => {
		const outer = connect("<button>Edit</button>");
		const inner = connect('<form method="DIALOG"><button value="discard">Discard</button></form>');
		outer.element.append(inner.element);
		openDialog(outer.element);
		openDialog(inner.element);
		inner.element.querySelector("button")!.click();
		await settle();
		expect(inner.asked).toEqual(["action:discard"]);
		expect(outer.asked).toEqual([]);
	});

	it("dialog/scroll-lock holds the page still while it's open", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		const overflow = () => getComputedStyle(document.documentElement).overflowY;
		expect(overflow()).not.toBe("hidden");
		await open(view);
		expect(overflow()).toBe("hidden");
		await userEvent.keyboard("{Escape}");
		await expect.poll(overflow).not.toBe("hidden");
	});

	it("dialog/dev-warnings warns when it has no title", interactive, async () => {
		allowConsole(/has no title/, "The case renders a dialog with no title on purpose.");
		const view = await mount(DialogCase, { props: { title: " " } });
		expect(dialog(view)).not.toBeNull();
		await expect
			.poll(
				() => capturedConsole().filter(({ message }) => message.includes("has no title")).length,
			)
			.toBe(1);
	});

	it("moves the live region in with the button that starts loading", interactive, async () => {
		const view = await mountScenario(DialogCase, "default");
		await open(view);
		byId(view, "save").focus();
		const region = () => document.querySelector("[data-inkline-announcer]");
		expect(dialog(view).contains(region())).toBe(true);
		expect(region()?.textContent).toBe("");
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => region()?.textContent).toBe("Saving");
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => dialog(view).open).toBe(false);
		expect(region()?.parentElement).toBe(document.body);
	});
});
