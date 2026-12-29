// A harness parent for the headless sidebar, with no recipe, so its own classes and no slot but the icon.
import { ref } from "@uxfront/unframework";

import ISidebarBase from "../../../src/components/sidebar/headless/ISidebarBase.uf.tsx";
import { itemsWith } from "../items";

export interface SidebarBaseCaseProps {
	scenario?: "default" | "plain";
}

export default function SidebarBaseCase({ scenario = "default" }: SidebarBaseCaseProps) {
	const collapsed = ref(false);

	return (
		<div>
			{scenario === "default" ? (
				<ISidebarBase
					id="app"
					label="Workspace"
					items={itemsWith(0)}
					current="#sales"
					collapsible={true}
					size="lg"
					classes={{ content: "list", item: "link", itemCurrent: "link here", badge: "count" }}
					v-model:collapsed={collapsed.value}
					class="mine"
				>
					{{ icon: (scope) => <i data-icon={scope.item.id}>*</i> }}
				</ISidebarBase>
			) : (
				<ISidebarBase id="app" label="Workspace" items={itemsWith(0)} drawer={false} />
			)}
		</div>
	);
}
