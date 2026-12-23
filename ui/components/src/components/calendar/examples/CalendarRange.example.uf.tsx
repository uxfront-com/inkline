import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange } from "../types.ts";

const textOf = (stay: string | DateRange) =>
	typeof stay === "string" ? "Pick your first and last day" : `From ${stay.start} to ${stay.end}`;

/**
 * A stay over two months, picked with two presses, in either order. The months sit side by side while
 * there's room for both, and stack when there isn't.
 *
 * @requires interactivity
 * @category Components/Forms/Calendar
 */
export default function CalendarRange() {
	const stay = ref<string | DateRange>({ start: "2026-12-28", end: "2027-01-03" });
	const month = ref("2026-12-01");

	return (
		<div class="_display:flex _max-width:[100%] _flex-direction:column _align-items:flex-start _gap:[0.75rem]">
			<ICalendar
				label="Your stay"
				range={true}
				months={2}
				today="2026-12-21"
				min="2026-12-21"
				v-model:value={stay.value}
				v-model:month={month.value}
			/>
			<p class="_margin:[0]">{textOf(stay.value)}</p>
		</div>
	);
}
