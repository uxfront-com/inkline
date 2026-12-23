import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange } from "../types.ts";

/**
 * A date years away: `caption="select"` swaps the title for a select of months and one of years, from
 * `min` to `max`.
 *
 * @requires interactivity
 * @category Components/Forms/Calendar
 */
export default function CalendarYear() {
	const date = ref<string | DateRange>("2019-06-14");
	const month = ref("2019-06-01");

	return (
		<ICalendar
			label="Date of purchase"
			caption="select"
			today="2026-12-21"
			min="2010-01-01"
			max="2026-12-21"
			v-model:value={date.value}
			v-model:month={month.value}
		/>
	);
}
