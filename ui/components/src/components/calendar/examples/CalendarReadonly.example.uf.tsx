import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange } from "../types.ts";

/**
 * A booked stay people look at and can't change. They can still turn the months and read each day, and
 * it works where no script runs.
 *
 * @category Components/Forms/Calendar
 */
export default function CalendarReadonly() {
	const stay = ref<string | DateRange>({ start: "2026-12-23", end: "2026-12-27" });
	const month = ref("2026-12-01");

	return (
		<ICalendar
			label="Your booked stay"
			range={true}
			readonly={true}
			today="2026-12-21"
			v-model:value={stay.value}
			v-model:month={month.value}
		/>
	);
}
