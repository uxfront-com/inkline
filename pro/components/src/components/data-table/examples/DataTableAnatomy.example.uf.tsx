import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../../../../../ui/components/src/components/button/styled/IButton.uf.tsx";
import IDataTable from "../styled/IDataTable.uf.tsx";
import type { DataTableColumn } from "../types.ts";

const columns: Array<DataTableColumn> = [
	{ key: "name", label: "Name" },
	{ key: "role", label: "Role" },
];
// Short names, so they fit between the markers on the narrowest screens.
const people = [
	{ id: "ada", name: "Ada", role: "Owner" },
	{ id: "grace", name: "Grace", role: "Admin" },
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The stage is narrow, so the search sits under the title on every screen, and has the
// text size of an `lg` table, so 1.5em is a line of its text. An `lg` frame has 1rem around each
// part, and its title, its bar and its search are 3rem tall. The header and each row have 0.875rem
// above and below a line. Each marker sits outside the frame, beside the part it names. The frame
// draws no focus ring of its own: the Input, the Table and the Pagination each draw theirs.
/**
 * The parts of a data table with rows selected, in a place as narrow as a phone.
 *
 * 1. **Frame** — The root, a `<div>` with a border around everything. It says how many rows a search leaves.
 * 2. **Toolbar** — The title and the search. The title is the table's name with its row count, and the bar covers it here.
 * 3. **Bulk bar** — Optional. It takes the title's place once rows are selected, so no row moves, and holds your actions.
 * 4. **Selected count** — How many rows are selected, on every page.
 * 5. **Search** — An Input that leaves the rows with its text. Beside the title where there's room, and under it where there isn't.
 * 6. **Table** — The Table, with the rows of one page. Its caption names it for a screen reader, and is hidden from sight.
 * 7. **Footer** — The Pagination, with the pages the rows take.
 *
 * @category Components/Data Display/Data Table
 * @requires interactivity
 */
export default function DataTableAnatomy() {
	const selected = ref<Array<string>>(["ada"]);

	return (
		<div
			inert
			class="_display:flex _justify-content:center _width:[100%] _box-sizing:[border-box] _padding-inline:[2.25rem]"
		>
			<div class="_position:relative _width:[100%] _max-width:[20rem] _margin-block:[2.75rem] _font-size:md _line-height:normal">
				<IDataTable
					id="anatomy"
					caption="Team"
					columns={columns}
					rows={people}
					size="lg"
					selectable={true}
					v-model:selected={selected.value}
				>
					{{
						bulk: (scope) => (
							<IButton size="sm" variant="outline" label={`Remove ${scope.selected.length}`} />
						),
					}}
				</IDataTable>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _flex-direction:column _top:[100%] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[3.875rem] _inset-inline-start:[100%] _margin-inline-start:[-0.5rem] _display:flex _align-items:center"
				>
					<span class="_width:[1.375rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[1.875rem] _inset-inline-end:[100%] _margin-inline-end:[-1.25rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[2.125rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _flex-direction:column _bottom:[100%] _inset-inline-start:[4.5rem] _margin-inline-start:[-0.625rem] _margin-bottom:[-2rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_width:[0] _height:[3rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[5.875rem] _inset-inline-end:[100%] _margin-inline-end:[-1.5rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
					<span class="_width:[2.375rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[calc(0.75em_-_-12.5rem)] _inset-inline-start:[100%] _margin-inline-start:[-0.75rem] _display:flex _align-items:center"
				>
					<span class="_width:[1.625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _bottom:[1.875rem] _inset-inline-start:[100%] _margin-inline-start:[-0.75rem] _display:flex _align-items:center"
				>
					<span class="_width:[1.625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
				</span>
			</div>
		</div>
	);
}
