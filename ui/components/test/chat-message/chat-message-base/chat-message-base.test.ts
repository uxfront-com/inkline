import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import {
	button,
	find,
	interactive,
	messages,
	part,
	parts,
	pause,
	SETTLED,
	useHeard,
} from "../page";
import type { Page } from "../page";
import ChatMessageBaseCase from "./ChatMessageBaseCase.uf.tsx";

const noAuthor = /\[IChatMessage\] has no author/;
const LIVE = '[aria-live], [aria-busy], [role="log"], [role="status"], [role="alert"]';
/** As many pieces as a long reply arrives in. */
const CHUNKS = 200;

const heard = useHeard();

const press = (view: Page, name: string) => button(view, name).click();
/** The reply in the `reply` scenario. */
const reply = (view: Page) => find(view, "#new");
const statusOf = (message: HTMLElement) => part(message, "status")?.textContent;
/** Presses a button that changes the reply's status, and waits until it's drawn. */
async function to(view: Page, name: string, status: string) {
	press(view, name);
	await expect.poll(() => reply(view).dataset.status).toBe(status);
}
/** Adds pieces to the reply, a few to a frame, as a fast one arrives. */
async function stream(view: Page, chunks: number) {
	const before = find(view, "#text")?.textContent.length ?? 0;
	for (let chunk = 1; chunk <= chunks; chunk += 1) {
		press(view, "chunk");
		if (chunk % 10 === 0) {
			await pause(4);
		}
	}
	await expect
		.poll(() => find(view, "#text")?.textContent)
		.toHaveLength(before + chunks * "word ".length);
}
const mountReply = (props: Record<string, unknown> = {}): Promise<View> =>
	mount(ChatMessageBaseCase, { props: { scenario: "reply", announce: "status", ...props } });

describeTargets("chat-message/chat-message-base", () => {
	it("chat-message/deterministic-dom renders the same on every target, with IDs that differ", async () => {
		for (const scenario of ["talk", "states", "levels"]) {
			const view = await mountScenario(ChatMessageBaseCase, scenario);
			await view.expectParity(scenario);
			const ids = [...view.container.querySelectorAll("article [id]")].map(({ id }) => id);
			expect(ids.length).toBeGreaterThanOrEqual(messages(view).length);
			expect(new Set(ids).size).toBe(ids.length);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("chat-message/article, chat-message/named and chat-message/heading say whose each one is", async () => {
		const view = await mountScenario(ChatMessageBaseCase, "talk");
		await expect.element(view.locator).toHaveAriaTree(`
- article "Ada 10:41":
  - heading "Ada" [level=3]
  - time: 10:41
  - paragraph: Is it ready?
  - button "Copy Ada's message from 10:41": Copy
- article "Ada 10:42":
  - heading "Ada" [level=3]
  - time: 10:42
  - paragraph: No rush.
- article "Du":
  - heading "Du" [level=4]
  - text: Bearbeitet
  - paragraph: Fast.
  - text: Angehalten
`);
		await view.unmount();
		const levels = await mountScenario(ChatMessageBaseCase, "levels");
		expect(messages(levels).map((message) => part(message, "author")!.localName)).toEqual([
			"h2",
			"h3",
			"h4",
			"h5",
			"h6",
		]);
	});

	it("chat-message/author-always and chat-message/continued keep the author in every message", async () => {
		const view = await mountScenario(ChatMessageBaseCase, "talk");
		expect(messages(view).map((message) => part(message, "author")!.textContent)).toEqual([
			"Ada",
			"Ada",
			"Du",
		]);
		expect(messages(view).map((message) => message.dataset.continued)).toEqual([
			undefined,
			"",
			undefined,
		]);
	});

	it("chat-message/time has the words people read, and the same time for machines", async () => {
		const view = await mountScenario(ChatMessageBaseCase, "talk");
		const [first, second, third] = messages(view).map((message) => part(message, "time"));
		expect([first!.localName, first!.textContent]).toEqual(["time", "10:41"]);
		expect(first!.getAttribute("datetime")).toBe("2026-12-29T10:41");
		expect(second!.hasAttribute("datetime")).toBe(false);
		expect(third).toBeNull();
	});

	it("chat-message/avatar-decorative keeps the picture from screen readers, even one with an alt", async () => {
		const view = await mountScenario(ChatMessageBaseCase, "talk");
		expect(find(view, "img").closest('[aria-hidden="true"]')).toBe(
			part(messages(view)[0]!, "avatar"),
		);
	});

	it("chat-message/reading-order and chat-message/data-attributes put the parts in the order they're read", async () => {
		const view = await mountScenario(ChatMessageBaseCase, "talk");
		const [first, , third] = messages(view);
		expect(parts(first!)).toEqual([
			"avatar",
			"body",
			"header",
			"author",
			"time",
			"content",
			"actions",
		]);
		expect(parts(third!)).toEqual(["body", "header", "author", "edited", "content", "status"]);
		expect([first!.dataset.status, third!.dataset.status]).toEqual(["done", "stopped"]);
	});

	it("chat-message/status-in-words says where each one stands, and nothing about a finished one", async () => {
		const view = await mountScenario(ChatMessageBaseCase, "states");
		expect(messages(view).map(statusOf)).toEqual([
			"Waiting for a reply",
			"Replying",
			"Stopped",
			"Couldn't reply",
			undefined,
		]);
		// A reply that's only on its way has nothing to say yet.
		expect(part(messages(view)[0]!, "content")).toBeNull();
	});

	it("chat-message/language and chat-message/edited put lang and dir on the content alone", async () => {
		const view = await mountScenario(ChatMessageBaseCase, "talk");
		const [first, , third] = messages(view);
		expect(part(third!, "content")!.lang).toBe("de");
		expect(part(third!, "content")!.dir).toBe("auto");
		expect(part(first!, "content")!.dir).toBe("ltr");
		expect(view.container.querySelectorAll("[lang], [dir]")).toHaveLength(3);
		expect(part(third!, "edited")!.textContent).toBe("Bearbeitet");
	});

	it("chat-message/optional-parts leaves out each part that isn't given", async () => {
		const view = await mountScenario(ChatMessageBaseCase, "bare");
		const [message] = messages(view);
		// The content is there with nothing in it, and a script hides it.
		await expect
			.poll(() => parts(message!).filter((name) => name !== "content"))
			.toEqual(["body", "header", "author"]);
		expect(part(message!, "content")!.textContent).toBe("");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	// Not on Astro, where no script reads what was drawn: `:empty` hides a content with nothing in it.
	it("chat-message/optional-parts shows no part with nothing in it", interactive, async () => {
		const view = await mount(ChatMessageBaseCase, { props: { scenario: "blank" } });
		const shown = () => messages(view).map((message) => parts(message).slice(3));
		await expect.poll(shown).toEqual(Array.from({ length: 5 }, () => ["status"]));
		press(view, "arrive");
		await expect.poll(() => shown().at(-1)).toEqual(["content", "status", "actions"]);
		press(view, "arrive");
		await view.unmount();
		const kept = await mount(ChatMessageBaseCase, { props: { scenario: "kept" } });
		await pause(SETTLED);
		expect(messages(kept).map((message) => parts(message).slice(3))).toEqual([
			["content"],
			["content"],
			["content"],
		]);
	});

	it(
		"chat-message/announced-once says that a reply is on its way, and that it's finished, once each",
		interactive,
		async () => {
			const view = await mountReply();
			await expect.poll(heard).toEqual(["Claude: Waiting for a reply"]);
			await stream(view, 3);
			await to(view, "done", "done");
			await expect.poll(() => heard().length).toBe(2);
			await pause(SETTLED);
			expect(heard()).toEqual(["Claude: Waiting for a reply", "Claude: Finished replying"]);
		},
	);

	it(
		"chat-message/announced-once says that it's replying when it didn't wait, and again after it failed",
		interactive,
		async () => {
			const view = await mountReply({ start: "streaming" });
			await expect.poll(heard).toEqual(["Claude: Replying"]);
			await to(view, "fail", "failed");
			await expect.poll(() => heard().length).toBe(2);
			await to(view, "stream", "streaming");
			await expect.poll(heard).toEqual(["Claude: Replying", "Claude: Failed", "Claude: Replying"]);
		},
	);

	it(
		"chat-message/announced-once reads the whole reply with `message`, its last words included",
		interactive,
		async () => {
			const view = await mountReply({ announce: "message" });
			await expect.poll(() => heard().length).toBe(1);
			await stream(view, 2);
			await to(view, "done", "done");
			await expect
				.poll(heard)
				.toEqual(["Claude: Waiting for a reply", "Claude: A finished paragraph. word word end."]);
		},
	);

	it(
		"chat-message/announced-once waits for a region it has just added, or NVDA and JAWS miss it",
		interactive,
		async () => {
			const view = await mount(ChatMessageBaseCase, {
				props: { scenario: "arrival", announce: "message" },
			});
			let added = 0;
			let spoke = 0;
			const clock = new MutationObserver(() => {
				const region = document.querySelector("[data-inkline-announcer]");
				if (region && !added) {
					added = performance.now();
					expect(region.childElementCount).toBe(0);
				}
				if (region?.childElementCount && !spoke) {
					spoke = performance.now();
				}
			});
			clock.observe(document.body, { childList: true, subtree: true });
			press(view, "arrive");
			await expect.poll(heard).toEqual(["Ada: On my way."]);
			clock.disconnect();
			expect(spoke - added).toBeGreaterThanOrEqual(95);
			// The region leaves with the last message that used it.
			press(view, "arrive");
			await expect.poll(() => document.querySelector("[data-inkline-announcer]")).toBeNull();
		},
	);

	it(
		"chat-message/no-chunks says two things about a reply of 200 pieces, in no live region",
		interactive,
		async () => {
			for (const announce of ["status", "message"] as const) {
				const view = await mountReply({ announce });
				const before = heard().length;
				await expect.poll(() => heard().length).toBe(before + 1);
				await stream(view, CHUNKS);
				expect(part(reply(view), "content")!.closest(LIVE)).toBeNull();
				expect(view.container.querySelector(LIVE)).toBeNull();
				await pause(SETTLED);
				expect(heard()).toHaveLength(before + 1);
				await to(view, "done", "done");
				await expect.poll(() => heard().length).toBe(before + 2);
				await view.unmount();
			}
		},
	);

	it(
		"chat-message/status-announced says stopped, failed and a second try, once each",
		interactive,
		async () => {
			const view = await mountReply();
			await expect.poll(() => heard().length).toBe(1);
			await stream(view, 1);
			await to(view, "fail", "failed");
			await expect.poll(() => heard().at(-1)).toBe("Claude: Failed");
			expect(statusOf(reply(view))).toBe("Failed");
			await to(view, "wait", "waiting");
			await expect.poll(() => heard().length).toBe(3);
			await to(view, "stop", "stopped");
			await expect.poll(() => heard().at(-1)).toBe("Claude: Stopped");
			await pause(SETTLED);
			expect(heard()).toHaveLength(4);
		},
	);

	it(
		"chat-message/history-quiet says nothing without `announce`, whatever becomes of it",
		interactive,
		async () => {
			const view = await mountReply({ announce: undefined });
			await stream(view, 1);
			await to(view, "fail", "failed");
			await to(view, "wait", "waiting");
			await to(view, "stop", "stopped");
			await to(view, "done", "done");
			await pause(SETTLED);
			expect(heard()).toEqual([]);
		},
	);

	it(
		"chat-message/labels says and shows every word in the page's language",
		interactive,
		async () => {
			const view = await mountReply({ german: true });
			const shown: Array<string | null | undefined> = [statusOf(reply(view))];
			for (const [name, status] of [
				["stream", "streaming"],
				["done", "done"],
				["stop", "stopped"],
				["fail", "failed"],
			] as const) {
				await to(view, name, status);
				shown.push(statusOf(reply(view)));
			}
			expect(shown).toEqual([
				"Wartet auf eine Antwort",
				"Antwortet gerade",
				undefined,
				"Angehalten",
				"Fehlgeschlagen",
			]);
			await expect
				.poll(heard)
				.toEqual([
					"Claude: Wartet auf eine Antwort",
					"Claude: Antwort fertig",
					"Claude: Angehalten",
					"Claude: Fehlgeschlagen",
				]);
		},
	);

	it(
		"chat-message/folded-quiet leaves what's folded in a closed <details> out of what it reads",
		interactive,
		async () => {
			await mount(ChatMessageBaseCase, { props: { scenario: "folded", announce: "message" } });
			await expect.poll(heard).toEqual(["Claude: Reasoning. Yes."]);
		},
	);

	it(
		"chat-message/no-focus-move leaves focus in the text box as a reply arrives, grows and ends",
		interactive,
		async () => {
			const view = await mountReply();
			find(view, "input").focus();
			await stream(view, 5);
			await to(view, "done", "done");
			await expect.poll(() => heard().length).toBe(2);
			expect(document.activeElement).toBe(find(view, "input"));
		},
	);

	it("chat-message/no-focus-move takes focus from a script, and Tab skips it", async () => {
		const view = await mountScenario(ChatMessageBaseCase, "talk");
		await userEvent.tab();
		expect(document.activeElement).toBe(button(view, "Copy Ada's message from 10:41"));
		messages(view)[1]!.focus();
		expect(document.activeElement).toBe(messages(view)[1]);
	});

	it(
		"chat-message/stable-content keeps focus and selected text while a reply grows",
		interactive,
		async () => {
			const view = await mountReply();
			await stream(view, 1);
			const nodes = ["#old p", "#first", "#text"].map((selector) => find(view, selector));
			const kept = find(view, "#keep");
			kept.focus();
			for (const selector of ["#old p", "#first"]) {
				// Inside the words, as a mouse does. Selecting the whole element hides a lost selection.
				const words = document
					.createTreeWalker(find(view, selector), NodeFilter.SHOW_TEXT)
					.nextNode()!;
				getSelection()!.setBaseAndExtent(words, 2, words, 9);
				const selected = getSelection()!.toString();
				expect(selected).toHaveLength(7);
				await stream(view, CHUNKS);
				expect(getSelection()!.toString()).toBe(selected);
			}
			expect(["#old p", "#first", "#text"].map((selector) => find(view, selector))).toEqual(nodes);
			expect(document.activeElement).toBe(kept);
			getSelection()!.removeAllRanges();
		},
	);

	it("chat-message/root-element puts attributes and classes on the message", async () => {
		const view = await mount(ChatMessageBaseCase, { props: { scenario: "root" } });
		const [message] = messages(view);
		expect([message!.id, message!.className, message!.dataset.topic]).toEqual([
			"mine",
			"mine",
			"report",
		]);
	});

	it("chat-message/root-element puts refs and listeners on the message", interactive, async () => {
		const view = await mount(ChatMessageBaseCase, { props: { scenario: "root" } });
		press(view, "reach");
		await expect.poll(() => messages(view)[0]!.className).toBe("mine reached");
		expect(document.activeElement).toBe(messages(view)[0]);
		find(view, "p").dispatchEvent(new Event("copy", { bubbles: true }));
		await expect.poll(() => view.emitted("copy")).toHaveLength(1);
	});

	it("warns in development about a message with no author", interactive, async () => {
		allowConsole(noAuthor, "The case leaves the author empty on purpose.");
		await mount(ChatMessageBaseCase, { props: { scenario: "unnamed" } });
		await expect
			.poll(() => capturedConsole().filter((entry) => noAuthor.test(entry.message)))
			.toHaveLength(1);
	});
});
