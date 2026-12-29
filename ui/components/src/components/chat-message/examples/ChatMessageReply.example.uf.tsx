import { computed, onUnmounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";
import { FIRST, WAIT, WORD, WORDS, written } from "./reply";
import type { ConversationMessage } from "./reply.ts";

/**
 * A reply that waits, streams and finishes, or stops. Each paragraph is an element of its own, so text
 * people select in a finished one stays selected as the next one grows. "Stop" stays in the page when
 * there's nothing to stop, so it never takes focus with it.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessageReply() {
	const question = ref("Why shouldn't a chat be a live region?");
	const messages = ref<Array<ConversationMessage>>([FIRST]);
	const running = computed(() => {
		const status = messages.value.at(-1)?.status;
		return status === "waiting" || status === "streaming";
	});
	/** How many words have arrived. */
	let words = 0;
	let wait: ReturnType<typeof setTimeout> | undefined;
	let typing: ReturnType<typeof setInterval> | undefined;

	/** Changes the last message, which is the reply. */
	function update(change: Partial<ConversationMessage>) {
		messages.value = messages.value.map((message, index) =>
			index === messages.value.length - 1 ? { ...message, ...change } : message,
		);
	}

	/** Adds the reply's next word, or ends it after the last one. */
	function write() {
		words += 1;
		if (words > WORDS) {
			clearInterval(typing);
			update({ status: "done" });
			return;
		}
		update({ status: "streaming", paragraphs: written(words) });
	}

	function ask() {
		const text = question.value.trim();
		if (!text || running.value) return;
		const id = messages.value.length;
		messages.value = [
			...messages.value,
			{ id, author: "You", status: "done", paragraphs: [text] },
			{ id: id + 1, author: "Claude", status: "waiting", announce: "status", paragraphs: [] },
		];
		question.value = "";
		words = 0;
		wait = setTimeout(() => {
			typing = setInterval(write, WORD);
		}, WAIT);
	}

	function stop() {
		clearTimeout(wait);
		clearInterval(typing);
		update({ status: "stopped" });
	}

	onUnmounted(() => {
		clearTimeout(wait);
		clearInterval(typing);
	});

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[100%] _max-width:[40rem] _margin-inline:[auto]">
			<section
				aria-label="Conversation with Claude"
				class="_display:flex _flex-direction:column _gap:md"
			>
				{messages.value.map((message) => (
					<IChatMessage
						key={message.id}
						author={message.author}
						side={message.author === "You" ? "end" : "start"}
						status={message.status}
						announce={message.announce}
					>
						{{
							avatar: () => <IAvatar size="sm" initials={message.author.slice(0, 1)} />,
							default: () => (
								<>
									{message.paragraphs.map((paragraph, index) => (
										<p key={index}>{paragraph}</p>
									))}
								</>
							),
						}}
					</IChatMessage>
				))}
			</section>
			<form
				class="_display:flex _flex-wrap:wrap _align-items:[flex-end] _gap:xs"
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					ask();
				}}
			>
				<IField
					id="chat-message-question"
					label="Ask Claude"
					class="_flex-grow:[1] _min-width:[12rem]"
				>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								name="question"
								autocomplete="off"
								v-model:value={question.value}
							/>
						),
					}}
				</IField>
				<IButton type="submit" color="primary" label="Send" />
				<IButton
					variant="outline"
					label="Stop"
					disabled={!running.value}
					focusableWhenDisabled={true}
					onClick={stop}
				/>
			</form>
		</div>
	);
}
