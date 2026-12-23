import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange, UnavailableDates } from "../types.ts";

const unavailable: Array<UnavailableDates> = [
	{ start: "2026-12-10", end: "2026-12-12", reason: "Fully booked", booked: true },
	{ start: "2026-12-24", end: "2026-12-26", reason: "Closed for the holidays" },
];

/**
 * Booked days, closed ones and the ones before today, each still reachable with the arrow keys. Its
 * reason shows under the days while it has focus, and a range runs over none of them.
 *
 * @requires interactivity
 * @category Components/Forms/Calendar
 */
export default function CalendarUnavailable() {
	const stay = ref<string | DateRange>("");
	const month = ref("2026-12-01");

	return (
		<ICalendar
			label="Your stay"
			range={true}
			today="2026-12-04"
			min="2026-12-04"
			unavailable={unavailable}
			v-model:value={stay.value}
			v-model:month={month.value}
		/>
	);
}
