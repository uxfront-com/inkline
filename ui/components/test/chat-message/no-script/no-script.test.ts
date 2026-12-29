import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { commands } from "vitest/browser";

import ChatMessageBaseCase from "../chat-message-base/ChatMessageBaseCase.uf.tsx";
import { messages, part } from "../page";
// The `ssr:` projects hold every target's server to this one file, so what's in it is what people get
// with no script on each of them.
const SERVER = "test/chat-message/no-script/__expected__/ssr.states.html";

const read = (container: HTMLElement) =>
	messages({ container }).map((message) =>
		["author", "content", "status"].map((name) => part(message, name)?.textContent.trim()),
	);

describeTargets("chat-message/no-script", () => {
	it("chat-message/no-script has the author, the content and the status in the server's markup", async () => {
		// The file writes each text in quotes.
		const markup = (await commands.readFile(SERVER)).replaceAll(/^\s*"(.*)"$/gm, "$1");
		const page = new DOMParser().parseFromString(markup, "text/html").body;
		expect(read(page)).toEqual([
			["Claude", undefined, "Waiting for a reply"],
			["Claude", "Half", "Replying"],
			["Claude", "Half", "Stopped"],
			["Claude", "Half", "Couldn't reply"],
			["You", "Whole", undefined],
		]);
		// And a script changes none of it.
		const view = await mount(ChatMessageBaseCase, { props: { scenario: "states" } });
		expect(read(view.container)).toEqual(read(page));
	});
});
