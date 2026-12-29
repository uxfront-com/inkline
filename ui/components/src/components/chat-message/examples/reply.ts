import type { ChatMessageStatus } from "../types.ts";

export interface ConversationMessage {
	id: number;
	author: string;
	status: ChatMessageStatus;
	/** Only a reply has it: people know what they wrote, and the first message was there already. */
	announce?: "status";
	/** The paragraphs written so far. */
	paragraphs: Array<string>;
}

/** What the conversation opens with. */
export const FIRST: ConversationMessage = {
	id: 0,
	author: "Claude",
	status: "done",
	paragraphs: ["Ask me about chats and screen readers."],
};

/** How long the reply waits before its first word, and between two words, in milliseconds. */
export const WAIT = 1200;
export const WORD = 70;

const REPLY = [
	"A screen reader reads what's added to a live region. When a reply arrives in pieces, it reads each piece.",
	"So the message says two things: that a reply is on its way, and that it's finished.",
].map((paragraph) => paragraph.split(" "));

/** How many words the reply has. */
export const WORDS = REPLY.flat().length;

/** The reply's paragraphs once this many of its words have arrived. */
export function written(words: number): Array<string> {
	let left = words;
	const paragraphs: Array<string> = [];
	for (const paragraph of REPLY) {
		if (left <= 0) break;
		paragraphs.push(paragraph.slice(0, left).join(" "));
		left -= paragraph.length;
	}
	return paragraphs;
}
