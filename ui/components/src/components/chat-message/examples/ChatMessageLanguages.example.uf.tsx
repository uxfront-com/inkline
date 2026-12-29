import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";

const GERMAN = { streaming: "Antwortet gerade", edited: "Bearbeitet" };

/**
 * A Hebrew message in an English page, an English one in a Hebrew page, where the sides mirror, and a
 * German one with German `labels`. `lang` and `dir` are the content's own, so each one is read in its
 * own language and direction.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessageLanguages() {
	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:[100%] _max-width:[40rem] _margin-inline:[auto]">
			<IChatMessage author="Noa" time="10:41" lang="he">
				{{
					avatar: () => <IAvatar size="sm" initials="N" />,
					default: () => "שלום, הדוח מוכן?",
				}}
			</IChatMessage>
			<div dir="rtl" lang="he" class="_display:flex _flex-direction:column _gap:md">
				<IChatMessage author="נועה" time="10:41">
					{{
						avatar: () => <IAvatar size="sm" initials="נ" />,
						default: () => "הדוח מוכן?",
					}}
				</IChatMessage>
				<IChatMessage author="את" side="end" time="10:42" lang="en">
					{{
						avatar: () => <IAvatar size="sm" initials="א" />,
						default: () => "Yes, it's in your inbox.",
					}}
				</IChatMessage>
			</div>
			<div lang="de">
				<IChatMessage author="Claude" status="streaming" edited={true} labels={GERMAN}>
					{{
						avatar: () => <IAvatar size="sm" initials="C" />,
						default: () => "Öffne zuerst die Benachrichtigungseinstellungen",
					}}
				</IChatMessage>
			</div>
		</div>
	);
}
