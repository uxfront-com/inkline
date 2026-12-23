import "virtual:styleframe.css";
import ITabs from "../styled/ITabs.uf.tsx";

const tabs = [
	{ value: "overview", label: "Overview" },
	{ value: "activity", label: "Activity" },
	{ value: "files", label: "Files" },
];
const text: Record<string, string> = {
	overview: "What the project is about, and who's on it.",
	activity: "What changed this week.",
	files: "Everything people attached.",
};

/**
 * The three sizes, `sm`, `md` and `lg`, on the same tabs.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsSizes() {
	return (
		<div class="_display:grid _gap:xl">
			<ITabs id="project-sm" label="Project, sm" tabs={tabs} size="sm">
				{{
					panel: (scope) => <p class="_margin:[0]">{text[scope.tab.value]}</p>,
				}}
			</ITabs>
			<ITabs id="project-md" label="Project, md" tabs={tabs} size="md">
				{{
					panel: (scope) => <p class="_margin:[0]">{text[scope.tab.value]}</p>,
				}}
			</ITabs>
			<ITabs id="project-lg" label="Project, lg" tabs={tabs} size="lg">
				{{
					panel: (scope) => <p class="_margin:[0]">{text[scope.tab.value]}</p>,
				}}
			</ITabs>
		</div>
	);
}
