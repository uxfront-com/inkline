import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";

/**
 * Two people on two sides. Ada's second message follows the first, so it's `continued`: its name and
 * its avatar don't show again, and screen readers still say whose it is.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessagePeople() {
	return (
		<section
			aria-label="Conversation with Ada"
			class="_display:flex _flex-direction:column _gap:md _width:[100%] _max-width:[40rem] _margin-inline:[auto]"
		>
			<IChatMessage author="Ada Lovelace" time="10:41" datetime="2026-12-29T10:41">
				{{
					avatar: () => <IAvatar size="sm" initials="AL" />,
					default: () => "Is the report ready?",
				}}
			</IChatMessage>
			<IChatMessage
				class="_margin-top:[-0.75rem]"
				author="Ada Lovelace"
				continued={true}
				time="10:42"
				datetime="2026-12-29T10:42"
			>
				{{
					avatar: () => <IAvatar size="sm" initials="AL" />,
					default: () => "No rush, I'm here all day.",
				}}
			</IChatMessage>
			<IChatMessage author="You" side="end" time="10:43" datetime="2026-12-29T10:43">
				{{
					avatar: () => <IAvatar size="sm" initials="Y" />,
					default: () => "Nearly. I'll send it before lunch.",
				}}
			</IChatMessage>
		</section>
	);
}
