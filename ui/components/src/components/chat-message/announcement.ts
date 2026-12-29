import { spoken } from "../alert/spoken";
import type { ChatMessageLabels, ChatMessageStatus } from "./types.ts";

const STATUS_LABELS: Record<ChatMessageStatus, string> = {
	waiting: "Waiting for a reply",
	streaming: "Replying",
	done: "Finished replying",
	stopped: "Stopped",
	failed: "Failed",
};

/** The word for where a message stands. */
export function statusLabel(status: ChatMessageStatus, labels?: ChatMessageLabels): string {
	return labels?.[status] ?? STATUS_LABELS[status];
}

export interface Announcement {
	author: string;
	status: ChatMessageStatus;
	/** Where the message stood before, or nothing when it has just appeared. */
	previous?: ChatMessageStatus;
	/** `message` reads a finished one out, and `status` says that it's finished. */
	announce: "message" | "status";
	labels?: ChatMessageLabels;
	/** The element that holds the words, once there are any. */
	content: HTMLElement | null;
}

/**
 * What a message says as it reaches a status, or an empty string. It says that a reply is on its way
 * once, whether it waits or streams first, then how it ended. What arrives in between is silent.
 */
export function announcement({
	author,
	status,
	previous,
	announce,
	labels,
	content,
}: Announcement): string {
	if (status === "streaming" && previous === "waiting") {
		return "";
	}
	const words = status === "done" && announce === "message" && content ? spoken(content) : "";
	return `${author}: ${words || statusLabel(status, labels)}`;
}
