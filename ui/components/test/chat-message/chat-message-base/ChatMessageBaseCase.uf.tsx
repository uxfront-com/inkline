// A harness parent. `talk` has every part, in English and in German, with a message that's continued.
// `bare` has only an author. `states` has one message for each status, and `levels` one for each
// heading level. `blank` fills the content and the actions with what templates leave when there are no
// words yet, and `kept` with things that aren't words. `reply` streams a reply below an earlier
// answer, `arrival` adds a whole message, and `folded` has reasoning in a closed <details>. `root`
// puts an id, a class, a listener and a ref on a message, and `unnamed` has no author.
import { defineEmits, ref, useTemplateRef } from "@uxfront/unframework";

import IChatMessageBase from "../../../src/components/chat-message/headless/IChatMessageBase.uf.tsx";
import type { ChatMessageStatus } from "../../../src/components/chat-message/types.ts";

const GERMAN = {
	waiting: "Wartet auf eine Antwort",
	streaming: "Antwortet gerade",
	done: "Antwort fertig",
	stopped: "Angehalten",
	failed: "Fehlgeschlagen",
	edited: "Bearbeitet",
};

export default function ChatMessageBaseCase({
	scenario = "talk",
	announce,
	start = "waiting",
	german = false,
}: {
	scenario?:
		| "talk"
		| "bare"
		| "states"
		| "levels"
		| "blank"
		| "kept"
		| "reply"
		| "arrival"
		| "folded"
		| "root"
		| "unnamed";
	announce?: "message" | "status";
	start?: "waiting" | "streaming" | "done";
	german?: boolean;
}) {
	const emit = defineEmits<{ copy: [] }>();
	const status = ref<ChatMessageStatus>(start);
	const text = ref("");
	const arrived = ref(false);
	const reached = ref(false);
	const none = ref("");
	const space = ref(" ");
	const message = useTemplateRef<HTMLElement>();

	function add() {
		status.value = "streaming";
		text.value += "word ";
	}
	// The last words and the end arrive together, as they often do.
	function finish() {
		text.value += "end";
		status.value = "done";
	}

	return (
		<div>
			{scenario === "talk" ? (
				<>
					<IChatMessageBase author="Ada" time="10:41" datetime="2026-12-29T10:41" dir="ltr">
						{{
							avatar: () => <img alt="Ada" src="data:," />,
							default: () => <p>Is it ready?</p>,
							actions: () => (
								<button type="button" aria-label="Copy Ada's message from 10:41">
									Copy
								</button>
							),
						}}
					</IChatMessageBase>
					<IChatMessageBase author="Ada" continued={true} time="10:42">
						{{
							avatar: () => <img alt="Ada" src="data:," />,
							default: () => <p>No rush.</p>,
						}}
					</IChatMessageBase>
					<IChatMessageBase
						author="Du"
						lang="de"
						status="stopped"
						edited={true}
						labels={GERMAN}
						headingLevel={4}
					>
						<p>Fast.</p>
					</IChatMessageBase>
				</>
			) : null}
			{scenario === "bare" ? <IChatMessageBase author="Ada" /> : null}
			{scenario === "states" ? (
				<>
					<IChatMessageBase author="Claude" status="waiting" />
					<IChatMessageBase author="Claude" status="streaming">
						Half
					</IChatMessageBase>
					<IChatMessageBase author="Claude" status="stopped">
						Half
					</IChatMessageBase>
					<IChatMessageBase author="Claude" status="failed" labels={{ failed: "Couldn't reply" }}>
						Half
					</IChatMessageBase>
					<IChatMessageBase author="You">Whole</IChatMessageBase>
				</>
			) : null}
			{scenario === "levels" ? (
				<>
					<IChatMessageBase author="Ada" headingLevel={2}>
						Two
					</IChatMessageBase>
					<IChatMessageBase author="Ada">Three</IChatMessageBase>
					<IChatMessageBase author="Ada" headingLevel={4}>
						Four
					</IChatMessageBase>
					<IChatMessageBase author="Ada" headingLevel={5}>
						Five
					</IChatMessageBase>
					<IChatMessageBase author="Ada" headingLevel={6}>
						Six
					</IChatMessageBase>
				</>
			) : null}
			{scenario === "blank" ? (
				<>
					<IChatMessageBase author="Claude" status="failed" />
					<IChatMessageBase author="Claude" status="failed">
						{none.value}
					</IChatMessageBase>
					<IChatMessageBase author="Claude" status="failed">
						{space.value}
					</IChatMessageBase>
					<IChatMessageBase author="Claude" status="failed">
						<p>{none.value}</p>
					</IChatMessageBase>
					<IChatMessageBase author="Claude" status="failed">
						{{
							default: () => <>{arrived.value ? <p>Words</p> : null}</>,
							actions: () => <>{arrived.value ? <button type="button">Copy</button> : null}</>,
						}}
					</IChatMessageBase>
					<button type="button" onClick={() => (arrived.value = true)}>
						arrive
					</button>
				</>
			) : null}
			{scenario === "kept" ? (
				<>
					<IChatMessageBase author="Ada">
						<img alt="" src="data:," />
					</IChatMessageBase>
					<IChatMessageBase author="Ada">
						<p>
							<img alt="" src="data:," />
						</p>
					</IChatMessageBase>
					<IChatMessageBase author="Ada">{0}</IChatMessageBase>
				</>
			) : null}
			{scenario === "reply" ? (
				<>
					<IChatMessageBase id="old" author="Claude">
						{{
							default: () => <p>An earlier answer to select.</p>,
							actions: () => (
								<button type="button" id="keep" aria-label="Copy the earlier answer">
									Copy
								</button>
							),
						}}
					</IChatMessageBase>
					<IChatMessageBase
						id="new"
						author="Claude"
						status={status.value}
						announce={announce}
						labels={german ? GERMAN : undefined}
					>
						<p id="first">A finished paragraph.</p>
						<p id="text">{text.value}</p>
					</IChatMessageBase>
					<input aria-label="Message" />
					<button type="button" onClick={add}>
						chunk
					</button>
					<button type="button" onClick={finish}>
						done
					</button>
					<button type="button" onClick={() => (status.value = "streaming")}>
						stream
					</button>
					<button type="button" onClick={() => (status.value = "stopped")}>
						stop
					</button>
					<button type="button" onClick={() => (status.value = "failed")}>
						fail
					</button>
					<button type="button" onClick={() => (status.value = "waiting")}>
						wait
					</button>
				</>
			) : null}
			{scenario === "arrival" ? (
				<>
					<button type="button" onClick={() => (arrived.value = !arrived.value)}>
						arrive
					</button>
					{arrived.value ? (
						<IChatMessageBase author="Ada" announce={announce}>
							<p>On my way</p>
						</IChatMessageBase>
					) : null}
				</>
			) : null}
			{scenario === "folded" ? (
				<IChatMessageBase author="Claude" announce={announce}>
					<details>
						<summary>Reasoning</summary>
						Loose steps
						<p>Secret steps</p>
					</details>
					<p>Yes.</p>
				</IChatMessageBase>
			) : null}
			{scenario === "root" ? (
				<>
					<IChatMessageBase
						ref={message}
						id="mine"
						class={reached.value ? "mine reached" : "mine"}
						data-topic="report"
						author="Ada"
						onCopy={() => emit("copy")}
					>
						<p>Is it ready?</p>
					</IChatMessageBase>
					<button
						type="button"
						onClick={() => {
							message.value?.focus();
							reached.value = true;
						}}
					>
						reach
					</button>
				</>
			) : null}
			{scenario === "unnamed" ? <IChatMessageBase author="">Hi</IChatMessageBase> : null}
		</div>
	);
}
