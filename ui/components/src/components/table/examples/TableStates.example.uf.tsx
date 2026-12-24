import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITable from "../styled/ITable.uf.tsx";
import { COLUMNS, PEOPLE } from "./people";

/** How long the team takes to load here, in milliseconds. */
const LOADING_TIME = 1500;

/**
 * A table with no rows, while they load, when there are none and when they didn't come. Press Try
 * again and the failed one loads its team. The button goes, and the table takes focus, so people keep
 * their place.
 *
 * @category Components/Data Display/Table
 */
export default function TableStates() {
	const rows = ref(PEOPLE.slice(0, 0));
	const loading = ref(false);
	const error = ref("Couldn't load the team. Check your connection.");

	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:[100%]">
			<ITable id="team-loading" caption="Loading" columns={COLUMNS} rows={[]} loading={true} />
			<ITable
				id="team-empty"
				caption="Empty"
				columns={COLUMNS}
				rows={[]}
				emptyLabel="No one's on the team yet"
			/>
			<ITable
				id="team-failed"
				caption="Failed"
				columns={COLUMNS}
				rows={rows.value}
				loading={loading.value}
				error={error.value || undefined}
				loadedLabel="{count} people"
			>
				{{
					errorContent: ({ message }) => (
						<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:sm">
							{message}
							<IButton
								size="sm"
								variant="outline"
								label="Try again"
								onClick={() => {
									error.value = "";
									loading.value = true;
									setTimeout(() => {
										rows.value = PEOPLE.slice(0, 3);
										loading.value = false;
									}, LOADING_TIME);
								}}
							/>
						</div>
					),
				}}
			</ITable>
		</div>
	);
}
