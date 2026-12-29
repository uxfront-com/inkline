import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { chatMessageRecipe } from "virtual:styleframe";

import IChatMessageBase from "../headless/IChatMessageBase.uf.tsx";
import type { ChatMessageProps } from "../types.ts";

/**
 * The styled Chat Message: the headless one with the theme's chat message recipe. It's one message in
 * a conversation, between people or with an assistant: who wrote it, what it says and where it stands.
 * The content goes in the default slot, the author's picture in `avatar`, and Buttons in `actions`.
 * Put people's own messages on the `end` side, and give a reply that streams its `status` from the
 * start.
 */
export default function IChatMessage({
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
	color = "neutral",
	variant = "subtle",
	size = "md",
	side = "start",
}: ChatMessageProps) {
	const slots = defineSlots<{ default?(): Element; avatar?(): Element; actions?(): Element }>();

	return (
		<IChatMessageBase
			class={chatMessageRecipe({ color, variant, size, side })}
			data-side={side}
			data-size={size}
			author={author}
			headingLevel={headingLevel}
			continued={continued}
			time={time}
			datetime={datetime}
			edited={edited}
			status={status}
			announce={announce}
			lang={lang}
			dir={dir}
			labels={labels}
		>
			{{
				default: slots.default,
				avatar: slots.avatar,
				actions: slots.actions,
			}}
		</IChatMessageBase>
	);
}
