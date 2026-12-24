import { computed, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITable from "../styled/ITable.uf.tsx";
import { COLUMNS, PEOPLE } from "./people";

const PAGES = [PEOPLE.slice(0, 3), PEOPLE.slice(3)];

/**
 * Two pages of members to select. What's selected on one page stays when people turn to the other,
 * and the count is a live region, so screen readers say it after each change.
 *
 * @category Components/Data Display/Table
 */
export default function TableSelection() {
	const page = ref(0);
	const selected = ref<Array<string>>(["ada", "grace", "alan"]);
	const rows = computed(() => PAGES[page.value] ?? []);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[100%]">
			<p role="status" class="_margin:[0] _font-size:sm">
				{selected.value.length} of {PEOPLE.length} selected
			</p>
			<ITable
				id="members"
				caption={`Members, page ${page.value + 1} of ${PAGES.length}`}
				columns={COLUMNS}
				rows={rows.value}
				selectable={true}
				v-model:selected={selected.value}
			/>
			{/* On the first and the last page, the button people pressed keeps its focus. */}
			<div class="_display:flex _flex-wrap:wrap _gap:sm">
				<IButton
					size="sm"
					variant="outline"
					label="Previous page"
					disabled={page.value === 0}
					focusableWhenDisabled={true}
					onClick={() => {
						page.value = 0;
					}}
				/>
				<IButton
					size="sm"
					variant="outline"
					label="Next page"
					disabled={page.value === 1}
					focusableWhenDisabled={true}
					onClick={() => {
						page.value = 1;
					}}
				/>
			</div>
		</div>
	);
}
