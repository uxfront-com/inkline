import { nextTick, onUnmounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";
import type { ChatMessageStatus } from "../types.ts";

/** How long the reply waits, and then streams, in milliseconds. */
const WAIT = 1500;

/**
 * Each status, and an edited message. "Try again" goes once it's pressed, so focus moves to its
 * message, which then waits, streams and finishes. The failed message was there when the page loaded,
 * so it has nothing to announce until people try again.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessageStates() {
	const status = ref<ChatMessageStatus>("failed");
	const retried = ref(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function retry() {
		retried.value = true;
		status.value = "waiting";
		timer = setTimeout(() => {
			status.value = "streaming";
			timer = setTimeout(() => {
				status.value = "done";
			}, WAIT);
		}, WAIT);
		// The button is gone by then, and focus with it.
		await nextTick();
		document.querySelector<HTMLElement>("article#chat-message-launch")?.focus();
	}

	onUnmounted(() => clearTimeout(timer));

	return (
		<div class="_display:flex _flex-direction:column _gap:lg _width:[100%] _max-width:[40rem] _margin-inline:[auto]">
			<IChatMessage author="Claude" status="waiting" />
			<IChatMessage author="Claude" status="streaming">
				The first step is to
			</IChatMessage>
			<IChatMessage author="Claude" status="stopped">
				There are three ways to
			</IChatMessage>
			<IChatMessage author="Ada Lovelace" time="10:42" edited={true}>
				Let's meet at three.
			</IChatMessage>
			<IChatMessage
				id="chat-message-launch"
				author="Claude"
				status={status.value}
				announce={retried.value ? "status" : undefined}
				labels={{ failed: "Couldn't reach the server" }}
			>
				{{
					default: () => (
						<>{status.value === "failed" ? null : <p>Here's the plan for the launch.</p>}</>
					),
					actions: () => (
						<>
							{status.value === "failed" ? (
								<IButton size="sm" variant="outline" label="Try again" onClick={retry} />
							) : null}
						</>
					),
				}}
			</IChatMessage>
		</div>
	);
}
