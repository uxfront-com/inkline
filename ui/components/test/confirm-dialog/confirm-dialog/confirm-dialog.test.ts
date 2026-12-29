import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, beforeEach, expect, vi } from "vitest";
import type { MockInstance } from "vitest";
import { page, userEvent } from "vitest/browser";

import {
	confirmDialog,
	firstQuestion,
	hasHosts,
} from "../../../src/components/confirm-dialog/confirm";
import type { ConfirmDialogOptions } from "../../../src/components/confirm-dialog/confirm";
import { at, emulate, press } from "../../slider/pointer";
import { keyDown, keyRepeats, keyUp } from "../keys";
import ConfirmDialogCase from "./ConfirmDialogCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipes hide a closed dialog and size an open one. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

const SCREEN = { width: 1000, height: 800 };
const PHONE = { width: 320, height: 640 };

// The component logs in development, and these read what it says.
let warned: MockInstance<typeof console.warn>;
let logged: MockInstance<typeof console.warn>;
beforeEach(async () => {
	await page.viewport(SCREEN.width, SCREEN.height);
	warned = vi.spyOn(console, "warn").mockImplementation(() => {});
	logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
/** What a test leaves in the page, which has to go with it. */
const cleanups: Array<() => void> = [];
afterEach(() => {
	for (const clean of cleanups.splice(0)) {
		clean();
	}
	vi.restoreAllMocks();
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

const ATLAS = {
	title: "Delete Atlas?",
	description: "This deletes the project and its 12 files. You can't undo it.",
	confirmLabel: "Delete project",
	cancelLabel: "Keep project",
	destructive: true,
} satisfies ConfirmDialogOptions;
const ask = (options: Partial<ConfirmDialogOptions> = {}) =>
	confirmDialog({ ...ATLAS, ...options });

const wait = (ms: number) =>
	new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
/** What a promise gave, or "waiting" when it hasn't yet. */
const soFar = (answer: Promise<boolean>) =>
	Promise.race([answer, wait(100).then(() => "waiting" as const)]);

const openQuestions = () => [
	...document.querySelectorAll<HTMLDialogElement>('dialog[role="alertdialog"][open]'),
];
const question = () => openQuestions()[0]!;
const titleOf = () => openQuestions()[0]?.querySelector("h2")?.textContent?.trim();
/** Waits until a question shows, with focus in it. */
async function asked(title = "Delete Atlas?") {
	await expect.poll(titleOf).toBe(title);
	await expect.poll(() => question().matches(":modal")).toBe(true);
	await expect.poll(() => document.activeElement).toBe(no());
}
const noQuestion = () => expect.poll(() => openQuestions().length).toBe(0);
// Angular renders each component inside a host element, which can have the same attribute.
const part = (name: string) =>
	question().querySelector<HTMLElement>(`button[data-slot="${name}"], div[data-slot="${name}"]`);
const yes = () => part("confirm")!;
const no = () => part("cancel")!;
const alertText = () => openQuestions()[0]?.querySelector('[role="alert"]')?.textContent?.trim();
/** A button of the page, and not an Angular host that has the same id. */
const byId = (id: string) => document.querySelector<HTMLElement>(`button[id="${id}"]`)!;
const row = (file: string) => document.querySelector(`[data-row="${file}"]`);
/** What has focus: its id, or its tag. */
const focused = () => document.activeElement?.id || document.activeElement?.localName;

/** Mounts the page once its Confirm Dialog can answer, which on some targets takes a moment. */
async function layout(scenario = "default"): Promise<View> {
	const view = await mountScenario(ConfirmDialogCase, scenario);
	await expect.poll(hasHosts).toBe(true);
	return view;
}

/** An action that ends when the test says so. */
function slowAction() {
	let resolve = () => {};
	let reject = (_error: Error) => {};
	const promise = new Promise<void>((onWorks, onFails) => {
		resolve = onWorks;
		reject = onFails;
	});
	return {
		run: vi.fn(() => promise),
		works: () => resolve(),
		fails: () => reject(new Error("503")),
	};
}

/** Focuses a button of the page and presses `Enter`, as people do. */
async function pressEnterOn(id: string) {
	byId(id).focus();
	await userEvent.keyboard("{Enter}");
}

describeTargets("confirm-dialog/confirm-dialog", () => {
	it("confirm-dialog/deterministic-dom is a closed dialog on the server", async () => {
		const view = await mountScenario(ConfirmDialogCase, "default");
		const dialog = view.container.querySelector<HTMLDialogElement>("dialog#confirm-dialog")!;
		expect(dialog.hasAttribute("open")).toBe(false);
		expect(getComputedStyle(dialog).display).toBe("none");
		expect(view.getByRole("alertdialog").query()).toBeNull();
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["default", "options"]) {
			const view = await layout(scenario);
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	it("confirm-dialog/deterministic-dom draws each state the same way", interactive, async () => {
		const view = await layout();
		const action = slowAction();
		const answer = ask({ onConfirm: action.run });
		await asked();
		await view.expectParity("asked");
		expect(
			[...question().querySelectorAll("h2, p, button")].map((el) => el.textContent?.trim()),
		).toEqual([ATLAS.title, ATLAS.description, ATLAS.cancelLabel, ATLAS.confirmLabel]);
		await userEvent.click(yes());
		await expect.poll(() => yes().getAttribute("aria-disabled")).toBe("true");
		await expect
			.poll(() => document.querySelector("[data-inkline-announcer]")?.textContent)
			.toBe("Working");
		await view.expectParity("busy");
		document.querySelector("[data-inkline-announcer]")?.replaceChildren();
		action.fails();
		await expect.poll(alertText).toContain("That didn't work. Try again.");
		await view.expectParity("failed");
		await expect.element(view.locator).toHaveNoAxeViolations();
		await userEvent.click(no());
		expect(await answer).toBe(false);
	});

	it("confirm-dialog/one-call asks from anywhere, and gives a promise", interactive, async () => {
		await layout();
		const answer = ask();
		expect(answer).toBeInstanceOf(Promise);
		await asked();
		expect(await soFar(answer)).toBe("waiting");
		await userEvent.click(no());
		await answer;
	});

	it("confirm-dialog/only-yes-is-true is true for yes alone", interactive, async () => {
		await layout();
		for (const [how, expected] of [
			["yes", true],
			["no", false],
			["Escape", false],
		] as const) {
			const answer = ask();
			await asked();
			await (how === "Escape"
				? userEvent.keyboard("{Escape}")
				: userEvent.click(how === "yes" ? yes() : no()));
			expect(await answer, how).toBe(expected);
			await noQuestion();
		}
	});

	it("confirm-dialog/only-yes-is-true waits for the action", interactive, async () => {
		await layout();
		const action = slowAction();
		const answer = ask({ onConfirm: action.run });
		await asked();
		await userEvent.click(yes());
		expect(await soFar(answer)).toBe("waiting");
		action.works();
		expect(await answer).toBe(true);
		await noQuestion();
	});

	it(
		"confirm-dialog/only-yes-is-true is false when the browser closes it",
		interactive,
		async () => {
			await layout();
			const answer = ask();
			await asked();
			question().close();
			expect(await answer).toBe(false);
			// The next one still opens.
			const next = ask({ title: "Delete Borealis?" });
			await asked("Delete Borealis?");
			await userEvent.click(yes());
			expect(await next).toBe(true);
		},
	);

	it(
		"confirm-dialog/way-out leaves with either way out, after a failure too",
		interactive,
		async () => {
			await layout();
			for (const how of ["no", "Escape"]) {
				const answer = ask({ onConfirm: () => Promise.reject(new Error("503")) });
				await asked();
				await userEvent.click(yes());
				await expect.poll(alertText).toBeTruthy();
				await (how === "no" ? userEvent.click(no()) : userEvent.keyboard("{Escape}"));
				expect(await answer, how).toBe(false);
				await noQuestion();
			}
		},
	);

	it("confirm-dialog/backdrop-waits answers nothing on the backdrop", interactive, async () => {
		await layout();
		const answer = ask();
		await asked();
		const pressed = vi.fn();
		question().addEventListener("click", pressed);
		await press({ x: 5, y: 5 });
		expect(pressed).toHaveBeenCalledOnce();
		expect(await soFar(answer)).toBe("waiting");
		expect(question().matches(":modal")).toBe(true);
		await userEvent.keyboard("{Escape}");
		expect(await answer).toBe(false);
	});

	it(
		"confirm-dialog/safe-focus starts on no, so a quick Enter destroys nothing",
		interactive,
		async () => {
			await layout();
			await pressEnterOn("after-a");
			await asked("Delete a?");
			expect(question().hasAttribute("data-destructive")).toBe(true);
			// confirm-dialog/focus-visible: it opened from the keyboard, so the ring shows.
			expect(no().matches(":focus-visible")).toBe(true);
			expect(getComputedStyle(no()).outlineStyle).toBe("solid");
			await userEvent.keyboard("{Enter}");
			await noQuestion();
			await wait(100);
			expect(row("a")).not.toBeNull();
		},
	);

	it("confirm-dialog/no-stray-press ignores Enter while it's held down", interactive, async () => {
		await layout();
		const opened = vi.fn();
		const showModal = HTMLDialogElement.prototype.showModal;
		vi.spyOn(HTMLDialogElement.prototype, "showModal").mockImplementation(function (
			this: HTMLDialogElement,
		) {
			opened();
			showModal.call(this);
		});
		byId("after-a").focus();
		await keyDown("Enter");
		await asked("Delete a?");
		await keyRepeats("Enter");
		await wait(50);
		expect(titleOf()).toBe("Delete a?");
		expect(opened).toHaveBeenCalledOnce();
		await keyUp("Enter");
		await userEvent.keyboard("{Enter}");
		await noQuestion();
		expect(row("a")).not.toBeNull();
	});

	it(
		"confirm-dialog/no-stray-press ignores Escape while it's held down, over a Dialog",
		interactive,
		async () => {
			await layout();
			await userEvent.click(byId("edit"));
			const editor = document.querySelector<HTMLDialogElement>("dialog#editor")!;
			await expect.poll(() => editor.matches(":modal")).toBe(true);
			const answers: Array<Promise<boolean>> = [];
			// The Dialog leaves an `Escape` that's prevented alone, and this one asks in its place.
			editor.addEventListener("keydown", (event) => {
				if (event.key === "Escape") {
					event.preventDefault();
					answers.push(ask({ title: "Discard changes?" }));
				}
			});
			byId("discard").focus();
			await keyDown("Escape");
			await asked("Discard changes?");
			await keyRepeats("Escape");
			await wait(50);
			expect(titleOf()).toBe("Discard changes?");
			expect(answers).toHaveLength(1);
			await keyUp("Escape");
			await userEvent.keyboard("{Escape}");
			expect(await answers[0]).toBe(false);
			await noQuestion();
			expect(editor.open).toBe(true);
			await expect.poll(focused).toBe("discard");
		},
	);

	it(
		"confirm-dialog/no-stray-press ignores the second click of a double-click",
		interactive,
		async () => {
			await layout();
			const click = (target: Element, detail: number) => {
				for (const type of ["mousedown", "mouseup", "click"]) {
					target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, detail }));
				}
			};
			const first = ask();
			const second = ask({ title: "Delete Borealis?" });
			await asked();
			click(yes(), 2);
			click(no(), 2);
			expect(await soFar(first)).toBe("waiting");
			// One that began here counts, but not for the next question in line.
			click(yes(), 1);
			expect(await first).toBe(true);
			await asked("Delete Borealis?");
			click(yes(), 2);
			expect(await soFar(second)).toBe("waiting");
			await userEvent.dblClick(yes());
			expect(await second).toBe(true);
		},
	);

	it("confirm-dialog/runs-once runs the action once for two presses", interactive, async () => {
		await layout();
		const action = slowAction();
		const answer = ask({ onConfirm: action.run });
		await asked();
		// Both come before the button is drawn busy.
		yes().click();
		yes().click();
		await expect.poll(() => yes().getAttribute("aria-disabled")).toBe("true");
		await userEvent.click(yes(), { force: true });
		await userEvent.click(no());
		yes().focus();
		await userEvent.keyboard("{Enter}{ }{Escape}");
		expect(await soFar(answer)).toBe("waiting");
		expect(question().open).toBe(true);
		expect(action.run).toHaveBeenCalledOnce();
		action.works();
		expect(await answer).toBe(true);
		expect(action.run).toHaveBeenCalledOnce();
	});

	it(
		"confirm-dialog/says-busy keeps focus on the busy button, and says so",
		interactive,
		async () => {
			const view = await layout();
			await view.rerender({ busyLabel: "Deleting" });
			await view.expectParity("busy-label");
			const action = slowAction();
			const answer = ask({ onConfirm: action.run });
			await asked();
			await userEvent.tab();
			const button = yes();
			expect(document.activeElement).toBe(button);
			const sizes = () =>
				[question(), yes(), no()].map((el) => {
					const { width, height } = el.getBoundingClientRect();
					return [width, height];
				});
			await wait(200);
			const before = sizes();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => button.getAttribute("aria-disabled")).toBe("true");
			// The same element, with the same focus, name and size.
			expect(yes()).toBe(button);
			expect(document.activeElement).toBe(button);
			expect(button.textContent).toContain("Delete project");
			expect(button.querySelector('svg[data-slot="spinner"]')).not.toBeNull();
			// confirm-dialog/steady
			expect(sizes()).toEqual(before);
			await expect
				.poll(() => question().querySelector("[data-inkline-announcer]")?.textContent)
				.toBe("Deleting");
			action.works();
			await answer;
		},
	);

	it(
		"confirm-dialog/error-in-place says what went wrong, then tries again",
		interactive,
		async () => {
			await layout();
			const third = slowAction();
			const onConfirm = vi
				.fn<() => Promise<void>>()
				.mockRejectedValueOnce(new Error("503"))
				.mockRejectedValueOnce(new Error("503"))
				.mockImplementationOnce(third.run);
			const answer = ask({ onConfirm, errorMessage: "Atlas is still here. Try again." });
			await asked();
			await userEvent.click(yes());
			await expect.poll(alertText).toContain("Atlas is still here. Try again.");
			expect(logged).toHaveBeenCalledWith("[confirmDialog] onConfirm failed:", expect.any(Error));
			expect(document.activeElement).toBe(yes());
			// confirm-dialog/error-look: an icon and words.
			const error = part("error")!;
			expect(error.querySelector('svg[data-slot="icon"]')).not.toBeNull();
			expect(error.querySelector('[data-slot="type"]')?.textContent).toContain("Error");
			// The second failure is a new alert, so it's announced too.
			const first = question().querySelector('[role="alert"]');
			await userEvent.click(yes());
			await expect.poll(() => question().querySelector('[role="alert"]') !== first).toBe(true);
			await expect.poll(alertText).toContain("Atlas is still here.");
			await userEvent.click(yes());
			// The old error leaves as the action runs again.
			await expect.poll(() => question().querySelector('[role="alert"]')).toBeNull();
			third.works();
			expect(await answer).toBe(true);
			expect(onConfirm).toHaveBeenCalledTimes(3);
		},
	);

	it("confirm-dialog/error-in-place falls back to its own words", interactive, async () => {
		const view = await layout();
		await view.rerender({ errorMessage: "Try later." });
		await view.expectParity("error-message");
		for (const [errorMessage, expected] of [
			[(error: unknown) => `Failed with ${(error as Error).message}.`, "Failed with 503."],
			[
				() => {
					throw new Error("no words");
				},
				"Try later.",
			],
			[undefined, "Try later."],
		] as const) {
			const answer = ask({ onConfirm: () => Promise.reject(new Error("503")), errorMessage });
			await asked();
			await userEvent.click(yes());
			await expect.poll(alertText).toContain(expected);
			await userEvent.keyboard("{Escape}");
			await answer;
			await noQuestion();
		}
		expect(logged).toHaveBeenCalledWith("[confirmDialog] errorMessage failed:", expect.any(Error));
	});

	it("draws an open question again when the component's words change", interactive, async () => {
		// With props from the start: Qwik's test adapter mounts a case that had none all over again.
		const view = await layout("options");
		const action = slowAction();
		const answer = ask({ cancelLabel: undefined, onConfirm: action.run });
		await asked();
		await userEvent.click(yes());
		await expect
			.poll(() => question().querySelector("[data-inkline-announcer]")?.textContent)
			.toBe("Working");
		// It empties itself a while later, which the capture below shouldn't depend on.
		question().querySelector("[data-inkline-announcer]")?.replaceChildren();
		action.fails();
		await expect.poll(alertText).toContain("Fehler.");
		expect(no().textContent?.trim()).toBe("Abbrechen");
		await view.rerender({
			id: "ask",
			cancelLabel: "Zurück",
			size: "lg",
			errorMessage: "Das hat nicht geklappt.",
		});
		await expect.poll(() => no().textContent?.trim()).toBe("Zurück");
		await expect.poll(alertText).toContain("Das hat nicht geklappt.");
		await view.expectParity("other-words");
		await userEvent.click(no());
		expect(await answer).toBe(false);
	});

	it("confirm-dialog/destructive-look adds a color to the words", interactive, async () => {
		await layout();
		const looks: Array<string> = [];
		for (const destructive of [true, false]) {
			const answer = ask({ destructive });
			await asked();
			expect(question().hasAttribute("data-destructive")).toBe(destructive);
			expect(yes().getAttribute("data-color")).toBe(destructive ? "error" : "primary");
			expect(yes().textContent?.trim()).toBe("Delete project");
			looks.push(getComputedStyle(yes()).backgroundColor);
			await userEvent.keyboard("{Escape}");
			await answer;
			await noQuestion();
		}
		expect(looks[0]).not.toBe(looks[1]);
	});

	it(
		"confirm-dialog/target-size and confirm-dialog/fits-screen hold at 320px",
		interactive,
		async () => {
			await layout();
			await page.viewport(PHONE.width, PHONE.height);
			const long = "Donaudampfschifffahrtsgesellschaftskapitänsmütze";
			for (const direction of ["ltr", "rtl"]) {
				document.documentElement.dir = direction;
				cleanups.push(() => document.documentElement.removeAttribute("dir"));
				const answer = ask({
					title: `${long}?`,
					description: long,
					confirmLabel: `${long} löschen`,
					cancelLabel: `${long} behalten`,
					onConfirm: () => Promise.reject(new Error("503")),
					errorMessage: `${long}. ${long}.`,
				});
				await asked(`${long}?`);
				await userEvent.click(yes());
				await expect.poll(alertText).toContain(long);
				const panel = question().getBoundingClientRect();
				expect(panel.left).toBeGreaterThanOrEqual(0);
				expect(panel.right).toBeLessThanOrEqual(PHONE.width);
				for (const element of [question(), ...question().querySelectorAll<HTMLElement>("*")]) {
					if (
						element.matches(
							"[data-slot=type], svg, svg *, [data-inkline-announcer], [data-inkline-announcer] *",
						)
					) {
						continue;
					}
					expect(element.scrollWidth, element.outerHTML.slice(0, 120)).toBeLessThanOrEqual(
						Math.max(element.clientWidth, Math.ceil(element.getBoundingClientRect().width)) + 1,
					);
				}
				for (const button of [yes(), no()]) {
					const { width, height, left, right } = button.getBoundingClientRect();
					expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
					expect(left).toBeGreaterThanOrEqual(panel.left);
					expect(right).toBeLessThanOrEqual(panel.right);
				}
				await userEvent.keyboard("{Escape}");
				await answer;
				await noQuestion();
			}
		},
	);

	it("confirm-dialog/forced-colors keeps every boundary", interactive, async () => {
		await layout();
		await emulate({ name: "forced-colors", value: "active" });
		try {
			await pressEnterOn("during-a");
			await asked("Delete a?");
			await userEvent.keyboard("{Escape}");
			await noQuestion();
			const answer = ask({ onConfirm: () => Promise.reject(new Error("503")) });
			await asked();
			await userEvent.tab();
			await userEvent.keyboard("{Enter}");
			await expect.poll(alertText).toBeTruthy();
			const drawn = (element: Element) => {
				const { borderTopStyle, borderTopWidth, borderTopColor } = getComputedStyle(element);
				return (
					borderTopStyle === "solid" &&
					Number.parseFloat(borderTopWidth) >= 1 &&
					borderTopColor !== getComputedStyle(question()).backgroundColor
				);
			};
			for (const element of [question(), yes(), no(), part("error")!]) {
				expect(drawn(element), element.outerHTML.slice(0, 120)).toBe(true);
			}
			expect(getComputedStyle(yes()).outlineStyle).toBe("solid");
			await userEvent.keyboard("{Escape}");
			await answer;
		} finally {
			await emulate();
		}
	});

	it("leaves no gap over the buttons without an error", interactive, async () => {
		await layout();
		const answer = ask();
		await asked();
		const header = question().querySelector('[data-slot="header"]')!.getBoundingClientRect();
		const actions = question().querySelector('[data-slot="actions"]')!.getBoundingClientRect();
		expect(actions.top - header.bottom).toBeLessThan(1);
		await userEvent.keyboard("{Escape}");
		await answer;
	});

	it("confirm-dialog/one-at-a-time shows questions in order", interactive, async () => {
		await layout();
		const answers = ["First?", "Second?", "Third?"].map((title) => ask({ title }));
		for (const [index, title] of ["First?", "Second?", "Third?"].entries()) {
			await asked(title);
			expect(openQuestions()).toHaveLength(1);
			await userEvent.click(index === 1 ? no() : yes());
			expect(await answers[index]).toBe(index !== 1);
		}
		await noQuestion();
	});

	it(
		"confirm-dialog/one-at-a-time puts one asked inside an action first",
		interactive,
		async () => {
			await layout();
			for (const inner of [true, false]) {
				let heard: boolean | undefined;
				const outer = ask({
					title: "Leave?",
					onConfirm: async () => {
						heard = await ask({ title: "Discard changes?" });
					},
				});
				const last = ask({ title: "Last?" });
				await asked("Leave?");
				await userEvent.click(yes());
				await asked("Discard changes?");
				expect(openQuestions()).toHaveLength(1);
				await userEvent.click(inner ? yes() : no());
				expect(await outer).toBe(true);
				expect(heard).toBe(inner);
				await asked("Last?");
				await userEvent.keyboard("{Escape}");
				expect(await last).toBe(false);
				await noQuestion();
			}
		},
	);

	it(
		"confirm-dialog/one-at-a-time brings the running one back, busy or with its error",
		interactive,
		async () => {
			await layout();
			const action = slowAction();
			const answer = ask({
				title: "Leave?",
				onConfirm: async () => {
					await ask({ title: "Discard changes?" });
					await action.run();
				},
			});
			await asked("Leave?");
			await userEvent.click(yes());
			await asked("Discard changes?");
			await userEvent.keyboard("{Escape}");
			await expect.poll(titleOf).toBe("Leave?");
			expect(yes().getAttribute("aria-disabled")).toBe("true");
			action.fails();
			await expect.poll(alertText).toContain("That didn't work");
			await userEvent.keyboard("{Escape}");
			expect(await answer).toBe(false);
		},
	);

	it("confirm-dialog/one-at-a-time shows it once with two in the page", interactive, async () => {
		const view = await layout();
		await view.rerender({ second: true });
		await view.expectParity("two");
		const answer = ask();
		await asked();
		expect(openQuestions().map(({ id }) => id)).toEqual(["confirm-dialog"]);
		// The second takes over the question when the first leaves.
		await view.rerender({ second: true, host: false });
		await expect.poll(() => openQuestions().map(({ id }) => id)).toEqual(["second"]);
		await asked();
		await userEvent.click(yes());
		expect(await answer).toBe(true);
		await noQuestion();
		await view.expectParity("second-took-over");
	});

	it("confirm-dialog/over-a-dialog opens on top, and gives focus back", interactive, async () => {
		await layout();
		await userEvent.click(byId("edit"));
		const editor = document.querySelector<HTMLDialogElement>("dialog#editor")!;
		await expect.poll(() => editor.matches(":modal")).toBe(true);
		await userEvent.click(byId("discard"));
		await asked("Discard changes?");
		expect(editor.open).toBe(true);
		const { x, y } = at(question(), 0.5);
		expect(question().contains(document.elementFromPoint(x, y))).toBe(true);
		await userEvent.keyboard("{Escape}");
		await noQuestion();
		await expect.poll(() => document.querySelector("#said")?.textContent).toBe("no");
		expect(editor.open).toBe(true);
		await expect.poll(focused).toBe("discard");
	});

	it(
		"confirm-dialog/return-focus goes back past a Dialog that closes on a yes",
		interactive,
		async () => {
			await layout();
			const editor = document.querySelector<HTMLDialogElement>("dialog#editor")!;
			await pressEnterOn("edit");
			await expect.poll(() => editor.matches(":modal")).toBe(true);
			await pressEnterOn("leave");
			await asked("Discard changes?");
			await userEvent.click(yes());
			await noQuestion();
			await expect.poll(() => editor.open).toBe(false);
			await expect.poll(focused).toBe("edit");
			// It stays there as the look for a lost focus goes on.
			await wait(100);
			expect(focused()).toBe("edit");
		},
	);

	it(
		"confirm-dialog/always-answers when the browser closes it as its action runs",
		interactive,
		async () => {
			await layout();
			for (const works of [true, false]) {
				const action = slowAction();
				const answer = ask({ onConfirm: action.run });
				await asked();
				await userEvent.click(yes());
				question().close();
				// The browser's `close` event comes a task later.
				await wait(50);
				await noQuestion();
				(works ? action.works : action.fails)();
				expect(await soFar(answer)).toBe(works);
			}
		},
	);

	it("confirm-dialog/always-answers says no when the last one leaves", interactive, async () => {
		const view = await layout();
		const answers = [ask(), ask({ title: "Delete Borealis?" })];
		await asked();
		await view.rerender({ host: false });
		expect(await Promise.all(answers)).toEqual([false, false]);
		expect(firstQuestion()).toBeUndefined();
		await view.expectParity("last-one-left");
	});

	it("confirm-dialog/always-answers says no once signal withdraws it", interactive, async () => {
		await layout();
		const [open, waiting, gone] = [
			new AbortController(),
			new AbortController(),
			new AbortController(),
		];
		gone.abort();
		expect(await ask({ signal: gone.signal })).toBe(false);
		const first = ask({ signal: open.signal });
		const second = ask({ title: "Delete Borealis?", signal: waiting.signal });
		await asked();
		waiting.abort();
		expect(await second).toBe(false);
		expect(titleOf()).toBe("Delete Atlas?");
		open.abort();
		expect(await first).toBe(false);
		await noQuestion();
	});

	it("confirm-dialog/always-answers gives a running action's own result", interactive, async () => {
		await layout();
		for (const works of [true, false]) {
			const controller = new AbortController();
			const action = slowAction();
			const answer = ask({ signal: controller.signal, onConfirm: action.run });
			await asked();
			await userEvent.click(yes());
			controller.abort();
			await noQuestion();
			expect(await soFar(answer)).toBe("waiting");
			(works ? action.works : action.fails)();
			expect(await answer).toBe(works);
		}
	});

	it("confirm-dialog/return-focus goes back to what asked", interactive, async () => {
		await layout();
		await pressEnterOn("after-b");
		await asked("Delete b?");
		await userEvent.keyboard("{Escape}");
		await noQuestion();
		await expect.poll(focused).toBe("after-b");
	});

	it("confirm-dialog/return-focus goes to the list once the row is gone", interactive, async () => {
		await layout();
		for (const [id, file] of [
			["after-a", "a"],
			["during-b", "b"],
		] as const) {
			await pressEnterOn(id);
			await asked(`Delete ${file}?`);
			await userEvent.click(yes());
			await expect.poll(() => row(file)).toBeNull();
			await expect.poll(focused).toBe("ul");
		}
		// Its tabindex goes once focus moves on, so nobody tabs to a list.
		byId("after-c").focus();
		expect(document.querySelector("ul")!.hasAttribute("tabindex")).toBe(false);
	});

	it("confirm-dialog/return-focus goes where returnFocus says", interactive, async () => {
		await layout();
		byId("next-a").focus();
		for (const [file, next] of [
			["a", "next-b"],
			["b", "next-c"],
			["c", "ul"],
		] as const) {
			await userEvent.keyboard("{Enter}");
			await asked(`Delete ${file}?`);
			await userEvent.click(yes());
			await expect.poll(() => row(file)).toBeNull();
			await expect.poll(focused).toBe(next);
			await noQuestion();
		}
	});

	it(
		"confirm-dialog/return-focus counts focus left on the closed question as lost",
		interactive,
		async () => {
			await layout();
			byId("after-a").focus();
			const answer = ask({ returnFocus: () => byId("after-b") });
			await asked();
			const button = yes();
			// Chrome keeps it there for a frame at most, so this holds it until something else takes it.
			const active = vi.spyOn(document, "activeElement", "get");
			question().addEventListener("close", () => active.mockReturnValue(button));
			byId("after-b").addEventListener("focus", () => active.mockRestore());
			row("a")!.remove();
			button.click();
			await answer;
			await expect.poll(focused).toBe("after-b");
		},
	);

	it(
		"confirm-dialog/return-focus holds for a question asked over another, or right after",
		interactive,
		async () => {
			await layout();
			for (const [file, after] of [
				["a", false],
				["b", true],
			] as const) {
				byId(`after-${file}`).focus();
				const first = ask({ title: "First?" });
				await asked("First?");
				const options = { ...ATLAS, title: "Second?" };
				const second = after ? first.then(() => confirmDialog(options)) : confirmDialog(options);
				await userEvent.keyboard("{Escape}");
				await asked("Second?");
				row(file)!.remove();
				await userEvent.click(no());
				expect(await second).toBe(false);
				await noQuestion();
				await expect.poll(focused).toBe("ul");
			}
		},
	);

	it(
		"confirm-dialog/return-focus lets one asked right after choose its own place",
		interactive,
		async () => {
			await layout();
			byId("after-a").focus();
			const first = ask({
				title: "First?",
				onConfirm: () => row("a")!.remove(),
				returnFocus: () => byId("after-b"),
			});
			const second = first.then(() =>
				ask({ title: "Second?", returnFocus: () => byId("after-c") }),
			);
			await asked("First?");
			await userEvent.click(yes());
			await asked("Second?");
			await userEvent.keyboard("{Escape}");
			await second;
			await expect.poll(focused).toBe("after-c");
		},
	);

	it(
		"confirm-dialog/return-focus finds a place when the row goes a moment after",
		interactive,
		async () => {
			await layout();
			byId("after-a").focus();
			const answer = ask();
			await asked();
			await userEvent.click(yes());
			await answer;
			await expect.poll(focused).toBe("after-a");
			await wait(300);
			row("a")!.remove();
			await expect.poll(focused).toBe("ul");
		},
	);

	/** A button right in the body, so nothing around it is left once it's gone. */
	function lonelyButton(options: Partial<ConfirmDialogOptions> = {}) {
		const button = document.createElement("button");
		button.id = "lonely";
		button.textContent = "Ask";
		let answer = Promise.resolve(false);
		button.addEventListener("click", () => {
			answer = ask({ onConfirm: () => button.remove(), ...options });
		});
		document.body.append(button);
		cleanups.push(() => button.remove());
		return { button, answer: () => answer };
	}

	it("confirm-dialog/return-focus falls back to main", interactive, async () => {
		await layout();
		lonelyButton();
		await pressEnterOn("lonely");
		await asked();
		await userEvent.click(yes());
		await expect.poll(focused).toBe("main");
	});

	it("confirm-dialog/return-focus falls back to the h1 with no main", interactive, async () => {
		await layout();
		// The page has a `main`, so this one looks as if it had none.
		const main = document.querySelector("main")!;
		vi.spyOn(main, "focus").mockImplementation(() => {});
		lonelyButton();
		await pressEnterOn("lonely");
		await asked();
		await userEvent.click(yes());
		await expect.poll(focused).toBe("h1");
		expect(main.hasAttribute("tabindex")).toBe(false);
	});

	it(
		"confirm-dialog/return-focus finds a place when the last one leaves",
		interactive,
		async () => {
			const view = await layout();
			const section = document.createElement("section");
			document.body.append(section);
			cleanups.push(() => section.remove());
			const { button, answer } = lonelyButton();
			section.append(button);
			await pressEnterOn("lonely");
			await asked();
			button.remove();
			await view.rerender({ host: false });
			expect(await answer()).toBe(false);
			await expect.poll(focused).toBe("section");
			await view.expectParity("left-no-asker");
		},
	);

	it("confirm-dialog/return-focus goes on when returnFocus throws", interactive, async () => {
		await layout();
		byId("after-a").focus();
		const answer = ask({
			onConfirm: () => row("a")!.remove(),
			returnFocus: () => {
				throw new Error("no row");
			},
		});
		await asked();
		await userEvent.click(yes());
		await answer;
		await expect.poll(focused).toBe("ul");
		expect(logged).toHaveBeenCalledWith("[confirmDialog] returnFocus failed:", expect.any(Error));
	});

	it(
		"confirm-dialog/return-focus works where a click gives no focus, as in Safari",
		interactive,
		async () => {
			await layout();
			const asker = byId("after-a");
			const blur = () => asker.blur();
			asker.addEventListener("click", blur, { capture: true });
			await userEvent.click(asker);
			await asked("Delete a?");
			await userEvent.keyboard("{Escape}");
			await noQuestion();
			await expect.poll(focused).toBe("after-a");
		},
	);

	it(
		"confirm-dialog/return-focus leaves focus alone once people press or type",
		interactive,
		async () => {
			await layout();
			for (const [file, event] of [
				["a", new PointerEvent("pointerdown", { bubbles: true })],
				["b", new KeyboardEvent("keydown", { key: "Shift", bubbles: true })],
			] as const) {
				byId(`after-${file}`).focus();
				const answer = ask();
				await asked();
				await userEvent.keyboard("{Escape}");
				await answer;
				await expect.poll(focused).toBe(`after-${file}`);
				await wait(50);
				document.body.dispatchEvent(event);
				row(file)!.remove();
				await wait(200);
				expect(document.activeElement, event.type).toBe(document.body);
			}
		},
	);

	it("confirm-dialog/return-focus keeps the page where it was", interactive, async () => {
		await layout();
		const { button } = lonelyButton({ onConfirm: () => (button.disabled = true) });
		// Far below `main`, which takes the focus.
		button.style.marginBlock = "3000px";
		cleanups.push(() => window.scrollTo({ top: 0, behavior: "instant" }));
		await pressEnterOn("lonely");
		await asked();
		// Now, since the Dialog scrolls the page as it opens.
		button.scrollIntoView({ block: "center", behavior: "instant" });
		const { scrollY } = window;
		expect(scrollY).toBeGreaterThan(1000);
		// A pointer would scroll to the button first.
		yes().click();
		await expect.poll(focused).toBe("main");
		// A page that scrolls smoothly takes a moment to show it.
		await wait(100);
		expect(window.scrollY).toBe(scrollY);
	});

	it(
		"confirm-dialog/dev-warnings answers no at once with nothing to show it",
		interactive,
		async () => {
			const view = await layout();
			await view.rerender({ host: false });
			await expect.poll(() => document.querySelector("dialog#confirm-dialog")).toBeNull();
			await view.expectParity("no-host");
			warned.mockClear();
			const started = performance.now();
			expect(await ask()).toBe(false);
			expect(performance.now() - started).toBeLessThan(100);
			expect(warned).toHaveBeenCalledOnce();
			expect(warned.mock.calls[0]?.[0]).toContain("no Confirm Dialog is in the page");
		},
	);

	it("confirm-dialog/dev-warnings says what a question lacks", interactive, async () => {
		await layout();
		for (const [options, message] of [
			[{ title: " " }, "has no title"],
			[{ confirmLabel: undefined }, "has no confirmLabel"],
			[{ confirmLabel: "OK" }, "doesn't say what happens"],
			[{ confirmLabel: "yes" }, "doesn't say what happens"],
		] as const) {
			warned.mockClear();
			// Plain JavaScript can leave out what TypeScript asks for.
			const answer = ask(options);
			expect(warned).toHaveBeenCalledOnce();
			expect(warned.mock.calls[0]?.[0]).toContain(message);
			await expect.poll(() => openQuestions().length).toBe(1);
			await userEvent.keyboard("{Escape}");
			await answer;
			await noQuestion();
		}
		warned.mockClear();
		const answer = ask();
		await asked();
		await userEvent.keyboard("{Escape}");
		await answer;
		expect(warned).not.toHaveBeenCalled();
	});

	it("lets go of a signal once it has an answer", interactive, async () => {
		await layout();
		const { signal } = new AbortController();
		const removed = vi.spyOn(signal, "removeEventListener");
		const answer = ask({ signal });
		await asked();
		await userEvent.click(no());
		await answer;
		expect(removed).toHaveBeenCalledWith("abort", expect.any(Function));
	});

	it("confirm-dialog/server answers no, runs nothing and keeps nothing", interactive, async () => {
		const worker = new Worker(new URL("../server.ts", import.meta.url), { type: "module" });
		cleanups.push(() => worker.terminate());
		const asked = await new Promise<unknown>((resolve, reject) => {
			worker.addEventListener("message", ({ data }) => resolve(data));
			worker.addEventListener("error", () => reject(new Error("The worker failed.")));
		});
		expect(asked).toEqual({ documentType: "undefined", answer: false, ran: 0, left: false });
	});

	it(
		"confirm-dialog/typed needs a title and a confirmLabel, and an await",
		interactive,
		async () => {
			await layout();
			// Each line below fails the type check without its comment.
			const signal = AbortSignal.abort();
			// @ts-expect-error -- It has no title.
			await confirmDialog({ confirmLabel: "Delete project", signal });
			// @ts-expect-error -- It has no confirmLabel.
			await confirmDialog({ title: "Delete Atlas?", signal });
			// @ts-expect-error -- It's a promise, which TypeScript also refuses in an `if`.
			const forgotten: boolean = confirmDialog({ ...ATLAS, signal });
			expect(forgotten).toBeInstanceOf(Promise);
		},
	);

	it("confirm-dialog/role-and-name is found by its title", interactive, async () => {
		const view = await layout();
		const answer = ask();
		await asked();
		await expect.element(view.getByRole("alertdialog", { name: "Delete Atlas?" })).toBeVisible();
		await expect.element(view.locator).toHaveNoAxeViolations();
		await userEvent.keyboard("{Escape}");
		await answer;
		await noQuestion();
		expect(view.getByRole("alertdialog").query()).toBeNull();
	});

	it("confirm-dialog/described has its description, or nothing", interactive, async () => {
		await layout();
		for (const description of [ATLAS.description, undefined]) {
			const answer = ask({ description });
			await asked();
			const id = question().getAttribute("aria-describedby");
			expect(id && document.getElementById(id)?.textContent?.trim()).toBe(description ?? null);
			await userEvent.keyboard("{Escape}");
			await answer;
			await noQuestion();
		}
	});

	it("confirm-dialog/data-attributes marks its parts and its state", interactive, async () => {
		await layout();
		const answer = ask({ onConfirm: () => Promise.reject(new Error("503")) });
		await asked();
		await userEvent.click(yes());
		await expect.poll(alertText).toBeTruthy();
		expect(question().getAttribute("data-size")).toBe("sm");
		expect(question().hasAttribute("data-destructive")).toBe(true);
		for (const name of [
			"header",
			"title",
			"description",
			"body",
			"error",
			"actions",
			"cancel",
			"confirm",
		]) {
			expect(question().querySelector(`[data-slot="${name}"]`), name).not.toBeNull();
		}
		await userEvent.keyboard("{Escape}");
		await answer;
	});

	it("confirm-dialog/root-element puts attributes on the dialog", interactive, async () => {
		await layout();
		const answer = ask();
		await asked();
		expect(question().getAttribute("data-testid")).toBe("question");
		expect(question().closest(".mine.confirm-dialog")).not.toBeNull();
		await userEvent.keyboard("{Escape}");
		await answer;
	});
});
