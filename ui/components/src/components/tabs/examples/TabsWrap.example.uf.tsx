import "virtual:styleframe.css";
import ITabs from "../styled/ITabs.uf.tsx";

const tabs = [
	{ value: "general", label: "General" },
	{ value: "members", label: "Members" },
	{ value: "roles", label: "Roles" },
	{ value: "billing", label: "Billing" },
	{ value: "invoices", label: "Invoices" },
	{ value: "security", label: "Security and single sign-on for everyone in the organization" },
	{ value: "domains", label: "Domains" },
	{ value: "webhooks", label: "Webhooks" },
	{ value: "api-keys", label: "API keys" },
	{ value: "audit-log", label: "Audit log" },
	{ value: "exports", label: "Exports" },
	{ value: "danger-zone", label: "Danger zone" },
];

/**
 * Twelve tabs, one with a long label, on as many rows as they need, so every tab stays in sight.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsWrap() {
	return (
		<ITabs id="organization" label="Organization" tabs={tabs}>
			{{
				panel: (scope) => <p class="_margin:[0]">{scope.tab.label}</p>,
			}}
		</ITabs>
	);
}
