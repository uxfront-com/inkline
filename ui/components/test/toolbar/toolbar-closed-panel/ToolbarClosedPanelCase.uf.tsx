// A Toolbar in a Tabs panel and one in an Accordion item. The app turns Delete off while they're closed.
import { ref } from "@uxfront/unframework";

import IAccordion from "../../../src/components/accordion/styled/IAccordion.uf.tsx";
import IAccordionItem from "../../../src/components/accordion/styled/IAccordionItem.uf.tsx";
import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import ITabs from "../../../src/components/tabs/styled/ITabs.uf.tsx";
import IToolbar from "../../../src/components/toolbar/styled/IToolbar.uf.tsx";

export interface ToolbarClosedPanelCaseProps {
	scenario?: "tabs" | "accordion";
}
const tabs = [
	{ value: "edit", label: "Edit" },
	{ value: "preview", label: "Preview" },
];

export default function ToolbarClosedPanelCase({ scenario = "tabs" }: ToolbarClosedPanelCaseProps) {
	const isOff = ref(false);
	const tab = ref("edit");
	const isOpen = ref(true);
	return (
		<div>
			{scenario === "tabs" ? (
				<ITabs id="closed" label="Views" tabs={tabs} v-model:value={tab.value}>
					{{
						panel: (scope: { tab: { value: string } }) =>
							scope.tab.value === "edit" ? (
								<IToolbar label="Message">
									<IButton label="Move" />
									<IButton label="Delete" disabled={isOff.value} />
									<IButton label="Copy" />
								</IToolbar>
							) : (
								<p>Preview</p>
							),
					}}
				</ITabs>
			) : (
				<IAccordion>
					<IAccordionItem heading="Edit" v-model:open={isOpen.value}>
						<IToolbar label="Message">
							<IButton label="Move" />
							<IButton label="Delete" disabled={isOff.value} />
							<IButton label="Copy" />
						</IToolbar>
					</IAccordionItem>
				</IAccordion>
			)}
			<button type="button" data-test="after">
				After
			</button>
			<button
				type="button"
				data-test="off"
				onClick={() => {
					isOff.value = !isOff.value;
				}}
			>
				Turn Delete off or on
			</button>
			<button
				type="button"
				data-test="toggle"
				onClick={() => {
					tab.value = tab.value === "edit" ? "preview" : "edit";
					isOpen.value = !isOpen.value;
				}}
			>
				Close or open
			</button>
		</div>
	);
}
