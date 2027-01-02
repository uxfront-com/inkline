// A harness parent for the styled placeholder. `plain` passes the label on. `slot` fills the default
// slot. `row` has one with no label in a flex row, where nothing gives it a width, and `long` a
// 60-character word, in a block and in a flex row. `sized` has a ratio its label fits in, the same
// ratio with a label that needs more room, and one smaller than its padding, with the classes of the
// page's own that the test defines.
import IPlaceholder from "../../../src/components/placeholder/styled/IPlaceholder.uf.tsx";

const LONG_WORD = "Donaudampfschifffahrtselektrizitaetenhauptbetriebswerkbauunt";

export default function PlaceholderCase({
	scenario = "plain",
	label,
}: {
	scenario?: "plain" | "slot" | "row" | "long" | "sized";
	label?: string;
}) {
	return (
		<div>
			{scenario === "plain" ? <IPlaceholder label={label} /> : null}
			{scenario === "slot" ? (
				<IPlaceholder label="Not this">
					<strong>Map</strong>
				</IPlaceholder>
			) : null}
			{scenario === "row" ? (
				<div style="display: flex">
					<IPlaceholder />
				</div>
			) : null}
			{scenario === "long" ? (
				<>
					<IPlaceholder class="page-ratio" label={LONG_WORD} />
					<div style="display: flex">
						<IPlaceholder label={LONG_WORD} />
					</div>
				</>
			) : null}
			{scenario === "sized" ? (
				<div style="width: 120px">
					<IPlaceholder class="page-ratio" label="Map" />
					<IPlaceholder
						class="page-ratio"
						label="A chart of what the team sold each month this year, by region"
					/>
					<IPlaceholder class="page-icon" />
				</div>
			) : null}
		</div>
	);
}
