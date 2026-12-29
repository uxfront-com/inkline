import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";

/**
 * One message with its author's picture, its time and an action, and every other prop left to its
 * default. It's there when the page loads, so it has no `announce`.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessagePlayground() {
	return (
		<IChatMessage author="Claude" time="10:42" datetime="2026-12-29T10:42">
			{{
				avatar: () => <IAvatar size="sm" initials="C" />,
				default: () => "The report is in your inbox.",
				actions: () => (
					<IButton
						size="xs"
						variant="ghost"
						label="Copy"
						ariaLabel="Copy Claude's message from 10:42"
					/>
				),
			}}
		</IChatMessage>
	);
}
