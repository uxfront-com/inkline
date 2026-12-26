import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITable from "../styled/ITable.uf.tsx";
import type { TableColumn, TableSort } from "../types.ts";

const columns: Array<TableColumn> = [
	{ key: "name", label: "Name", sortable: true },
	{ key: "role", label: "Role" },
];
// Short names, so they fit between the markers on the narrowest screens.
const people = [
	{ id: "ada", name: "Ada", role: "Owner" },
	{ id: "grace", name: "Grace", role: "Admin" },
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The stage has the text size of an `lg` table, so 1.5em is a line of its text. The
// caption has 0.875rem below it, and the header and each row 0.875rem above and below, then a line.
// Each marker sits outside the table, beside the row it names, so it lands there whatever the font.
// The ring is drawn where the region's is.
/**
 * The parts of a table with a sorted column and its rows selected, as it looks when it scrolls and
 * has keyboard focus.
 *
 * 1. **Region** — A `<div>` around the table, inside the root. It scrolls sideways when the table is wider than its place, and it's a named tab stop while it does.
 * 2. **Caption** — A `<caption>` with the table's name, like "Team".
 * 3. **Header** — A `<th>` per column, with its label, in the `<thead>`.
 * 4. **Sort button** — Optional. The header's label and an arrow, in a button that fills the header.
 * 5. **Checkbox** — Optional. A Checkbox in each row, and one in the header for all the rows shown.
 * 6. **Row name** — The first cell of each row, a `<th>` too, since it says what the row is about.
 * 7. **Cell** — A `<td>` with the row's value for a column, or anything you put in it.
 * 8. **Focus ring** — Around the region while it has keyboard focus, or while the table takes focus from a control that has gone. A sort button draws its own, just inside its edge.
 *
 * @category Components/Data Display/Table
 */
export default function TableAnatomy() {
	const sort = ref<TableSort | undefined>({ key: "name", direction: "ascending" });
	const selected = ref<Array<string>>(["ada", "grace"]);

	return (
		<div
			inert
			class="_display:flex _justify-content:center _width:[100%] _box-sizing:[border-box] _padding-inline:[2.25rem]"
		>
			<div class="_position:relative _width:[100%] _max-width:[17rem] _margin-block:[2.75rem] _font-size:md _line-height:normal">
				<ITable
					id="anatomy"
					caption="Team"
					columns={columns}
					rows={people}
					size="lg"
					selectable={true}
					v-model:sort={sort.value}
					v-model:selected={selected.value}
				/>
				<span
					aria-hidden="true"
					class="_position:absolute _inset:[0] _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _flex-direction:column _top:[100%] _inset-inline-start:[75%] _margin-inline-start:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[calc(0.75em_-_0.625rem)] _inset-inline-end:[100%] _margin-inline-end:[-0.875rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[1.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[calc(2.25em_-_-1.125rem)] _inset-inline-start:[100%] _margin-inline-start:[-0.75rem] _display:flex _align-items:center"
				>
					<span class="_width:[1.625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _flex-direction:column _bottom:[100%] _inset-inline-start:[4.5rem] _margin-inline-start:[-0.625rem] _margin-bottom:[-3rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_width:[0] _height:[4rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[calc(3.75em_-_-2.875rem_-_-1px)] _inset-inline-end:[100%] _margin-inline-end:[-0.875rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
					<span class="_width:[1.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _flex-direction:column _top:[100%] _inset-inline-start:[4.5rem] _margin-inline-start:[-0.625rem] _margin-top:[-0.75rem] _display:flex _align-items:center"
				>
					<span class="_width:[0] _height:[1.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[calc(3.75em_-_-2.875rem_-_-1px)] _inset-inline-start:[100%] _margin-inline-start:[-0.75rem] _display:flex _align-items:center"
				>
					<span class="_width:[1.625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="8"
					class="_position:absolute _top:[calc(5.25em_-_-4.625rem_-_-2px)] _inset-inline-end:[100%] _margin-inline-end:[0.125rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						8
					</span>
					<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
