import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import ChatMessageActions from "../../../src/components/chat-message/examples/ChatMessageActions.example.uf.tsx";
import ChatMessageAnatomy from "../../../src/components/chat-message/examples/ChatMessageAnatomy.example.uf.tsx";
import ChatMessageExtras from "../../../src/components/chat-message/examples/ChatMessageExtras.example.uf.tsx";
import ChatMessageLanguages from "../../../src/components/chat-message/examples/ChatMessageLanguages.example.uf.tsx";
import ChatMessageLooks from "../../../src/components/chat-message/examples/ChatMessageLooks.example.uf.tsx";
import ChatMessagePeople from "../../../src/components/chat-message/examples/ChatMessagePeople.example.uf.tsx";
import ChatMessagePlayground from "../../../src/components/chat-message/examples/ChatMessagePlayground.example.uf.tsx";
import ChatMessageReply from "../../../src/components/chat-message/examples/ChatMessageReply.example.uf.tsx";
import ChatMessageStates from "../../../src/components/chat-message/examples/ChatMessageStates.example.uf.tsx";
import ChatMessageWide from "../../../src/components/chat-message/examples/ChatMessageWide.example.uf.tsx";
import { touchScreen } from "../../splitter/page";
import {
	actions,
	button,
	find,
	interactive,
	messages,
	nameOf,
	part,
	parts,
	pause,
	SETTLED,
	useHeard,
	useRecipes,
} from "../page";
import type { Page } from "../page";

const EXAMPLES = {
	ChatMessageActions,
	ChatMessageAnatomy,
	ChatMessageExtras,
	ChatMessageLanguages,
	ChatMessageLooks,
	ChatMessagePeople,
	ChatMessagePlayground,
	ChatMessageReply,
	ChatMessageStates,
	ChatMessageWide,
};
/** Longer than the Reply and the States examples take from one status to the next. */
const NEXT = { timeout: 8000 };

const heard = useHeard();
useRecipes();

const last = (view: Page) => messages(view).at(-1)!;
/** Presses a button the way a keyboard does. */
async function press(view: Page, name: string, key = "{Enter}") {
	button(view, name).focus();
	await userEvent.keyboard(key);
}

describeTargets("chat-message/chat-message-page", () => {
	it("chat-message/history-quiet and chat-message/contrast have ten examples that say nothing as they load, and pass axe", async () => {
		for (const [name, Example] of Object.entries(EXAMPLES)) {
			const view = await mount(Example);
			await pause(SETTLED);
			expect(heard(), name).toEqual([]);
			for (const message of messages(view)) {
				expect(part(message, "author")!.textContent, name).not.toBe("");
			}
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("streams a reply, with focus still in the field", interactive, async () => {
		const view = await mount(ChatMessageReply);
		const field = find(view, "input");
		field.focus();
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => messages(view)).toHaveLength(3);
		expect(messages(view).map(({ dataset }) => dataset.side)).toEqual(["start", "end", "start"]);
		expect(last(view).dataset.status).toBe("waiting");
		await expect.poll(() => last(view).dataset.status, NEXT).toBe("streaming");
		await expect.poll(() => last(view).querySelectorAll("p").length, NEXT).toBe(2);
		await expect.poll(() => last(view).dataset.status, NEXT).toBe("done");
		expect(last(view).querySelectorAll("p")[1]!.textContent).toMatch(/and that it's finished\.$/);
		expect(document.activeElement).toBe(field);
		await pause(SETTLED);
		expect(heard()).toEqual(["Claude: Waiting for a reply", "Claude: Finished replying"]);
	});

	it(
		"stops a reply, before its first word too, and keeps Stop in the page",
		interactive,
		async () => {
			const view = await mount(ChatMessageReply);
			await press(view, "Send");
			await expect.poll(() => messages(view)).toHaveLength(3);
			await press(view, "Stop");
			await expect.poll(() => last(view).dataset.status).toBe("stopped");
			// No words arrived, so there's no bubble.
			await expect
				.poll(() => parts(last(view)))
				.toEqual(["avatar", "body", "header", "author", "status"]);
			await expect.poll(heard).toEqual(["Claude: Waiting for a reply", "Claude: Stopped"]);
			expect(document.activeElement).toBe(button(view, "Stop"));
			await pause(1500);
			expect(last(view).dataset.status).toBe("stopped");
		},
	);

	it(
		"chat-message/retry-focus moves focus to the message once Try again goes",
		interactive,
		async () => {
			const view = await mount(ChatMessageStates);
			const failed = last(view);
			expect(part(failed, "status")!.textContent).toBe("Couldn't reach the server");
			await userEvent.tab();
			expect(document.activeElement).toBe(button(view, "Try again"));
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => document.activeElement).toBe(failed);
			expect(button(view, "Try again")).toBeUndefined();
			expect(getComputedStyle(failed).outlineStyle).toBe("solid");
			expect(failed.dataset.status).toBe("waiting");
			await expect.poll(heard).toEqual(["Claude: Waiting for a reply"]);
			await expect.poll(() => failed.dataset.status, NEXT).toBe("done");
			await expect
				.poll(heard)
				.toEqual(["Claude: Waiting for a reply", "Claude: Finished replying"]);
			// Nothing is left of the actions, and focus stayed on the message.
			expect(parts(failed)).toEqual(["body", "header", "author", "content"]);
			expect(document.activeElement).toBe(failed);
		},
	);

	it("chat-message/action-names says which message each action is for", async () => {
		const view = await mount(ChatMessageActions);
		expect(actions(view).map(nameOf)).toEqual([
			"Copy Ada's message from 10:41",
			"More for Ada's message from 10:41",
			"Copy Ada's message from 10:42",
			"More for Ada's message from 10:42",
			"Copy your message from 10:43",
			"More for your message from 10:43",
		]);
	});

	it(
		"chat-message/actions-keyboard reaches each action with Tab, and uses it with Enter and Space",
		interactive,
		async () => {
			const view = await mount(ChatMessageActions);
			await userEvent.tab();
			expect(nameOf(document.activeElement)).toBe("Copy Ada's message from 10:41");
			await userEvent.tab();
			expect(nameOf(document.activeElement)).toBe("More for Ada's message from 10:41");
			for (const [key, item, said] of [
				["{Enter}", "Pin", "Pinned"],
				[" ", "Mark as unread", "Marked as unread"],
			] as const) {
				button(view, "More for Ada's message from 10:41").focus();
				await userEvent.keyboard(key);
				await expect.poll(() => document.activeElement?.textContent.trim()).toBe("Pin");
				if (item !== "Pin") {
					await userEvent.keyboard("{ArrowDown}");
				}
				await expect.poll(() => document.activeElement?.textContent.trim()).toBe(item);
				await userEvent.keyboard("{Enter}");
				await expect.poll(() => heard().at(-1)).toBe(said);
			}
		},
	);

	it("chat-message/actions-visible shows every action on a touch screen, with no hover", async () => {
		await touchScreen(true);
		try {
			const view = await mount(ChatMessageActions);
			expect(matchMedia("(any-pointer: coarse)").matches).toBe(true);
			expect(actions(view)).toHaveLength(6);
			for (const action of actions(view)) {
				expect(action.checkVisibility({ opacityProperty: true, visibilityProperty: true })).toBe(
					true,
				);
				const { width, height } = action.getBoundingClientRect();
				expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
				action.focus();
				expect(document.activeElement).toBe(action);
				expect(getComputedStyle(action).opacity).toBe("1");
			}
		} finally {
			await touchScreen(false);
		}
	});
});
