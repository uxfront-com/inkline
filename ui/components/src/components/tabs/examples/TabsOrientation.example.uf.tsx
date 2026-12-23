import "virtual:styleframe.css";
import ITabs from "../styled/ITabs.uf.tsx";

const tabs = [
	{ value: "general", label: "General" },
	{ value: "notifications", label: "Notifications" },
	{ value: "integrations", label: "Integrations" },
];
const text: Record<string, string> = {
	general: "The workspace's name, its logo and its time zone.",
	notifications: "Which emails people get, and how often.",
	integrations: "The tools this workspace is connected to.",
};

/**
 * Vertical tabs in a column beside their panel, or above it where there's no room for both. Up and Down
 * move between them.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsOrientation() {
	return (
		<ITabs id="workspace" label="Workspace" tabs={tabs} orientation="vertical">
			{{
				panel: (scope) => <p class="_margin:[0]">{text[scope.tab.value]}</p>,
			}}
		</ITabs>
	);
}
