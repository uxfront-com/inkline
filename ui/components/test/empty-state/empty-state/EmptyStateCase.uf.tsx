// A harness parent. `full` is a styled empty state with every part, in the `size` it's given, and
// `bare` has only a heading, with `size` left to its default. `long` has a 60-character word in its
// heading and its text, on its own and in a Card. `table` has one in a Table wider than a phone.
// `fitted` has one in a Table with a single column, whose parent is as wide as what's in it.
import ICard from "../../../src/components/card/styled/ICard.uf.tsx";
import IEmptyState from "../../../src/components/empty-state/styled/IEmptyState.uf.tsx";
import ITable from "../../../src/components/table/styled/ITable.uf.tsx";

const LONG_WORD = "Donaudampfschifffahrtselektrizitaetenhauptbetriebswerkbauunt";
const COLUMNS = ["Name", "Role", "Joined", "Last seen", "Location", "Time zone", "Manager"].map(
	(label) => ({ key: label, label }),
);

export default function EmptyStateCase({
	scenario = "full",
	size = "md",
}: {
	scenario?: "full" | "bare" | "long" | "table" | "fitted";
	size?: "sm" | "md" | "lg";
}) {
	return (
		<div>
			{scenario === "full" ? (
				<IEmptyState class="page" heading="No projects yet" headingLevel={2} size={size}>
					{{
						media: () => (
							<svg viewBox="0 0 24 24" fill="currentColor">
								<path d="M3 7h18v12H3z" />
							</svg>
						),
						default: () => <p>Projects hold your team's work.</p>,
						actions: () => <button type="button">Add project</button>,
					}}
				</IEmptyState>
			) : null}
			{scenario === "bare" ? <IEmptyState heading="No projects yet" /> : null}
			{scenario === "long" ? (
				<>
					<IEmptyState heading={LONG_WORD}>{LONG_WORD}</IEmptyState>
					<ICard heading="Projects">
						<IEmptyState size="sm" heading={LONG_WORD} />
					</ICard>
				</>
			) : null}
			{scenario === "fitted" ? (
				<div class="_width:[fit-content]">
					<ITable
						id="fitted-team"
						caption="Team"
						columns={COLUMNS.slice(0, 1)}
						rows={[]}
						emptyLabel="No one matches"
					>
						{{
							empty: () => <IEmptyState size="sm" heading="No one matches" />,
						}}
					</ITable>
				</div>
			) : null}
			{scenario === "table" ? (
				<ITable id="team" caption="Team" columns={COLUMNS} rows={[]} emptyLabel="No one matches">
					{{
						empty: () => <IEmptyState size="sm" heading="No one matches" />,
					}}
				</ITable>
			) : null}
		</div>
	);
}
