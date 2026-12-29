// A harness parent. `talk` has two people on two sides, one of them twice in a row, each with an avatar
// and an action. `looks` has a message in each size, with a waiting, a stopped and a failed one. `wide`
// has a long word, code, a table and a picture beside an avatar. `empty` failed
// before its first word. `hebrew` has a Hebrew message in an
// English page and an English one in a Hebrew page.
import IAvatar from "../../../src/components/avatar/styled/IAvatar.uf.tsx";
import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IChatMessage from "../../../src/components/chat-message/styled/IChatMessage.uf.tsx";

const LONG = "reports".repeat(30);
const TALK = [
	{ id: "a", author: "Ada", time: "10:41", text: "Is it ready?", continued: false, side: "start" },
	{ id: "b", author: "Ada", time: "10:42", text: "No rush.", continued: true, side: "start" },
	{ id: "c", author: "You", time: "10:43", text: "Nearly.", continued: false, side: "end" },
] as const;

export default function ChatMessageCase({
	scenario = "talk",
}: {
	scenario?: "talk" | "looks" | "wide" | "empty" | "hebrew";
}) {
	return (
		<div>
			{scenario === "talk"
				? TALK.map((message) => (
						<IChatMessage
							key={message.id}
							id={message.id}
							class="mine"
							author={message.author}
							time={message.time}
							continued={message.continued}
							side={message.side}
						>
							{{
								avatar: () => <IAvatar size="sm" initials={message.author.slice(0, 1)} />,
								default: () => <p>{message.text}</p>,
								actions: () => (
									<IButton
										size="xs"
										variant="ghost"
										label="Copy"
										ariaLabel={`Copy ${message.author}'s message from ${message.time}`}
									/>
								),
							}}
						</IChatMessage>
					))
				: null}
			{scenario === "looks" ? (
				<>
					<IChatMessage id="sm" author="Claude" size="sm" status="waiting" />
					<IChatMessage id="md" author="Claude" status="stopped">
						Half
					</IChatMessage>
					<IChatMessage
						id="lg"
						author="Claude"
						size="lg"
						status="failed"
						color="dark"
						variant="outline"
					>
						Half
					</IChatMessage>
					<IChatMessage id="ghost" author="Claude" variant="ghost">
						Whole
					</IChatMessage>
				</>
			) : null}
			{scenario === "wide" ? (
				<IChatMessage author="Claude" time="10:42" edited={true}>
					{{
						avatar: () => <IAvatar size="sm" initials="C" />,
						default: () => (
							<>
								<p>{LONG}</p>
								<pre tabindex="0" role="region" aria-label="Code">
									{LONG}
								</pre>
								<div tabindex="0" role="region" aria-label="Prices">
									<table>
										<tbody>
											<tr>
												<td>{LONG}</td>
											</tr>
										</tbody>
									</table>
								</div>
								<svg width="1200" viewBox="0 0 1200 100" aria-hidden="true" />
							</>
						),
					}}
				</IChatMessage>
			) : null}
			{scenario === "empty" ? <IChatMessage author="Claude" status="failed" /> : null}
			{scenario === "hebrew" ? (
				<>
					<IChatMessage id="he" author="Noa" lang="he">
						{{
							avatar: () => <IAvatar size="sm" initials="N" />,
							default: () => "שלום, מה שלומך?",
						}}
					</IChatMessage>
					<div dir="rtl" lang="he">
						<IChatMessage id="he-end" author="נועה" side="end">
							{{
								avatar: () => <IAvatar size="sm" initials="N" />,
								default: () => "שלום",
								actions: () => <IButton size="xs" variant="ghost" label="העתקה" />,
							}}
						</IChatMessage>
						<IChatMessage id="en" author="נועה" lang="en">
							{{
								avatar: () => <IAvatar size="sm" initials="N" />,
								default: () => "Hello, how are you?",
								actions: () => <IButton size="xs" variant="ghost" label="Copy" />,
							}}
						</IChatMessage>
					</div>
				</>
			) : null}
		</div>
	);
}
