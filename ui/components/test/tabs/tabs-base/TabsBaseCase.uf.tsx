// A harness parent. `default` is an Account of three tabs, Team disabled, with text in each panel, and
// `slots` fills the icon's and the tab's slots too.
import ITabsBase from "../../../src/components/tabs/headless/ITabsBase.uf.tsx";
import type { TabItem } from "../../../src/components/tabs/types.ts";

export interface TabsBaseCaseProps {
	scenario?: "default" | "slots";
}

const TABS: Array<TabItem> = [
	{ value: "profile", label: "Profile" },
	{ value: "team", label: "Team", disabled: true },
	{ value: "security", label: "Security" },
];

export default function TabsBaseCase({ scenario = "default" }: TabsBaseCaseProps) {
	return (
		<div>
			{scenario === "default" ? (
				<ITabsBase id="account" label="Account" tabs={TABS}>
					{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
				</ITabsBase>
			) : (
				<ITabsBase id="account" label="Account" tabs={TABS}>
					{{
						leading: (scope) => <span class="dot">{scope.tab.disabled ? "-" : "+"}</span>,
						tab: (scope) => <b>{scope.tab.label}</b>,
						panel: (scope) => <p>{scope.tab.label} settings</p>,
					}}
				</ITabsBase>
			)}
		</div>
	);
}
