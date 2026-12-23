import "virtual:styleframe.css";
import ITabs from "../styled/ITabs.uf.tsx";

const tabs = [
	{ value: "details", label: "Details" },
	{ value: "invoices", label: "Invoices", disabled: true },
	{ value: "members", label: "Members" },
];
const text: Record<string, string> = {
	details: "This team is on the free plan. Invoices open once it's on a paid one.",
	invoices: "Every invoice, newest first.",
	members: "The four people on this team.",
};

/**
 * A disabled Invoices tab, which the arrow keys still reach and nothing opens. The open panel says why.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsDisabled() {
	return (
		<ITabs id="plan" label="Team" tabs={tabs}>
			{{
				panel: (scope) => <p class="_margin:[0]">{text[scope.tab.value]}</p>,
			}}
		</ITabs>
	);
}
