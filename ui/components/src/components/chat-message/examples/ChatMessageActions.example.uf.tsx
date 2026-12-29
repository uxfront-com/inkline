import { onMounted, onUnmounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import { announce, prepareAnnouncer, releaseAnnouncer } from "../../../announcer/announcer";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";
import { ICONS } from "./icons";

const MESSAGES = [
	{ id: "actions-1", author: "Ada", whose: "Ada's", time: "10:41", text: "Is the report ready?" },
	{ id: "actions-2", author: "Ada", whose: "Ada's", time: "10:42", text: "No rush." },
	{ id: "actions-3", author: "You", whose: "your", time: "10:43", text: "It's in your inbox." },
];
/** How long a button shows that it copied, in milliseconds. */
const COPIED_FOR = 2000;

// Room below the last message, so its menu fits in a small frame too.
/**
 * "Copy" and a menu on each of three messages. They're always in view, for people with a touch screen
 * or a keyboard, and each name says which message it's for. What an action did is said out loud
 * through the page's live region.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessageActions() {
	const copied = ref("");
	const box = useTemplateRef<HTMLElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;

	onMounted(() => {
		const el = box.value;
		if (!el) return;
		element = el;
		prepareAnnouncer(el);
	});

	onUnmounted(() => {
		clearTimeout(timer);
		if (element) releaseAnnouncer(element);
	});

	function say(text: string) {
		if (box.value) announce(box.value, text);
	}

	function copy(id: string, text: string) {
		navigator.clipboard.writeText(text).then(
			() => {
				copied.value = id;
				say("Copied");
				clearTimeout(timer);
				timer = setTimeout(() => {
					copied.value = "";
				}, COPIED_FOR);
			},
			() => say("Couldn't copy"),
		);
	}

	return (
		<section
			ref={box}
			aria-label="Conversation with Ada"
			class="_display:flex _flex-direction:column _gap:md _width:[100%] _max-width:[40rem] _margin-inline:[auto] _padding-bottom:[7rem]"
		>
			{MESSAGES.map((message, index) => (
				<IChatMessage
					key={message.id}
					author={message.author}
					continued={message.author === MESSAGES[index - 1]?.author}
					side={message.author === "You" ? "end" : "start"}
					time={message.time}
				>
					{{
						avatar: () => <IAvatar size="sm" initials={message.author.slice(0, 1)} />,
						default: () => <p>{message.text}</p>,
						actions: () => (
							<>
								<IButton
									size="xs"
									variant="ghost"
									iconOnly={true}
									label={`Copy ${message.whose} message from ${message.time}`}
									onClick={() => copy(message.id, message.text)}
								>
									{{
										leading: () => (
											<svg
												viewBox="0 0 24 24"
												width="1em"
												height="1em"
												fill="none"
												stroke="currentColor"
												stroke-width="2"
												stroke-linecap="round"
												stroke-linejoin="round"
											>
												<path d={copied.value === message.id ? ICONS.copied : ICONS.copy} />
											</svg>
										),
									}}
								</IButton>
								<IButton
									id={`${message.id}-trigger`}
									popovertarget={message.id}
									ariaHaspopup="menu"
									size="xs"
									variant="ghost"
									iconOnly={true}
									label={`More for ${message.whose} message from ${message.time}`}
								>
									{{
										leading: () => (
											<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor">
												<path d={ICONS.more} />
											</svg>
										),
									}}
								</IButton>
								<IDropdownMenu id={message.id}>
									<IDropdownMenuItem onSelect={() => say("Pinned")}>Pin</IDropdownMenuItem>
									<IDropdownMenuItem onSelect={() => say("Marked as unread")}>
										Mark as unread
									</IDropdownMenuItem>
								</IDropdownMenu>
							</>
						),
					}}
				</IChatMessage>
			))}
		</section>
	);
}
