import type { ChatMessageRecipeProps } from "../../recipes.ts";

/** Where a message stands. */
export type ChatMessageStatus = "waiting" | "streaming" | "done" | "stopped" | "failed";

/** The words the message adds, in your language. */
export interface ChatMessageLabels {
	/** Before the first words arrive, `"Waiting for a reply"` by default. */
	waiting?: string;
	/** While they arrive, `"Replying"` by default. */
	streaming?: string;
	/** Said once they're all there, and never shown, `"Finished replying"` by default. */
	done?: string;
	/** Someone stopped it, `"Stopped"` by default. */
	stopped?: string;
	/** It didn't work, `"Failed"` by default. Say what went wrong, like "Couldn't reach the server". */
	failed?: string;
	/** Its author changed it, `"Edited"` by default. */
	edited?: string;
}

export interface ChatMessageBaseProps {
	/** Who wrote it, like "Ada Lovelace" or "You". Screen readers get it from every message. */
	author: string;
	/** The level of the heading that holds `author`, which fits the page's outline. */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
	/** It follows a message by the same author, whose name and avatar don't need to show again. */
	continued?: boolean;
	/** When it was written, in the words people read, like "10:42". */
	time?: string;
	/** The same time for machines, like "2026-12-29T10:42Z". It needs `time`. */
	datetime?: string;
	/** Its author changed it, and it says so. */
	edited?: boolean;
	/** Where it stands. Pass it from the start for a reply that streams. */
	status?: ChatMessageStatus;
	/**
	 * Tells screen readers about it. `message` reads it out once it's whole, and `status` only says
	 * where it stands. Leave it out for messages the page loads with, and for people's own.
	 */
	announce?: "message" | "status";
	/** The language of the content, when it isn't the page's. */
	lang?: string;
	/** The direction of the content. `auto` takes it from the first letter that has one. */
	dir?: "auto" | "ltr" | "rtl";
	/** The words it adds, in your language. */
	labels?: ChatMessageLabels;
}

export interface ChatMessageProps
	extends
		ChatMessageBaseProps,
		Pick<ChatMessageRecipeProps, "color" | "variant" | "size" | "side"> {}
