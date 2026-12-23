import "virtual:styleframe.css";
import IBadge from "../../badge/styled/IBadge.uf.tsx";
import ITabs from "../styled/ITabs.uf.tsx";
import { icons } from "./content";

const tabs = [
	{ value: "inbox", label: "Inbox" },
	{ value: "sent", label: "Sent" },
	{ value: "archive", label: "Archive" },
];
const text: Record<string, string> = {
	inbox: "Three messages you haven't read.",
	sent: "Everything you sent.",
	archive: "Messages you're done with.",
};

/**
 * An icon before each label, hidden from assistive technologies, and a count that makes sense when it's
 * read: "Inbox 3 unread".
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsIcons() {
	return (
		<ITabs id="mail" label="Mail" tabs={tabs}>
			{{
				leading: (scope) => (
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d={icons[scope.tab.value]} />
					</svg>
				),
				tab: (scope) => (
					<>
						{scope.tab.label}
						{scope.tab.value === "inbox" ? (
							<IBadge size="sm" color="neutral" variant="soft">
								3{" "}
								<span class="_position:absolute _width:[1px] _height:[1px] _overflow:hidden _clip-path:[inset(50%)] _white-space:nowrap">
									unread
								</span>
							</IBadge>
						) : null}
					</>
				),
				panel: (scope) => <p class="_margin:[0]">{text[scope.tab.value]}</p>,
			}}
		</ITabs>
	);
}
