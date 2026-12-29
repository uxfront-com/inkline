import {
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	useId,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { announce as say, releaseAnnouncer } from "../../../announcer/announcer";
import { announcement, statusLabel } from "../announcement";
import { hideEmptyParts } from "../parts";
import type { ChatMessageBaseProps, ChatMessageStatus } from "../types.ts";

// One message in a conversation, between people or with an assistant. The root is an `<article>` named
// by its author and its time, and attributes, classes and listeners land on it. The author's name is
// always there, also when `continued` hides it on screen.
//
// With `announce`, the message speaks for itself through the page's one live region, once per change of
// `status`. A live region around the conversation would read a streamed reply out in pieces, and start
// again with each one. On Astro, which runs no client code, it says nothing.
//
// It never moves focus. The root takes focus from a script, so the page can move it here once "Try
// again" goes, and `Tab` skips it.
export default function IChatMessageBase({
	author,
	headingLevel = 3,
	continued = false,
	time,
	datetime,
	edited = false,
	status = "done",
	announce,
	lang,
	dir = "auto",
	labels,
}: ChatMessageBaseProps) {
	const slots = defineSlots<{
		/** What the message says: text, code, pictures, attachments or sources. */
		default?(): Element;
		/** The author's picture. It's decoration, since the name is beside it, so it holds no control. */
		avatar?(): Element;
		/** Buttons for this message, like "Copy". Each name says which message it's for. */
		actions?(): Element;
	}>();
	const id = useId();
	const root = useTemplateRef<HTMLElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let speaker: HTMLElement | undefined;

	function speak(previous?: ChatMessageStatus) {
		const el = root.value;
		if (!el || !announce) return;
		const text = announcement({
			author,
			status,
			previous,
			announce,
			labels,
			content: el.querySelector('[data-slot="content"]'),
		});
		if (!text) return;
		say(el, text);
		speaker = el;
	}

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		hideEmptyParts(el);
		speak();
		if (isDev) {
			if (!author?.trim()) {
				console.warn(
					"[IChatMessage] has no author: give it one, since nothing else says who wrote it.",
					el,
				);
			}
		}
	});

	// After the page is drawn, so the last words that arrived are in what's read out.
	watch(
		() => status,
		(current, previous) => speak(previous),
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (speaker) releaseAnnouncer(speaker);
		speaker = undefined;
	});

	return (
		<article
			ref={root}
			tabindex="-1"
			aria-labelledby={time ? `${id}-author ${id}-time` : `${id}-author`}
			data-status={status}
			data-continued={continued ? "" : undefined}
		>
			{slots.avatar ? (
				<div data-slot="avatar" aria-hidden="true">
					{slots.avatar?.()}
				</div>
			) : null}
			<div data-slot="body">
				<div data-slot="header">
					<component
						is={
							headingLevel === 2
								? "h2"
								: headingLevel === 4
									? "h4"
									: headingLevel === 5
										? "h5"
										: headingLevel === 6
											? "h6"
											: "h3"
						}
						id={`${id}-author`}
						data-slot="author"
					>
						{author}
					</component>
					{time ? (
						<time id={`${id}-time`} data-slot="time" datetime={datetime}>
							{time}
						</time>
					) : null}
					{edited ? <span data-slot="edited">{labels?.edited ?? "Edited"}</span> : null}
				</div>
				{status === "waiting" ? null : (
					<div data-slot="content" lang={lang} dir={dir}>
						{slots.default?.()}
					</div>
				)}
				{/* No role here: the message says each change once, through the page's shared region. */}
				{status === "done" ? null : <div data-slot="status">{statusLabel(status, labels)}</div>}
				{slots.actions ? <div data-slot="actions">{slots.actions?.()}</div> : null}
			</div>
		</article>
	);
}
