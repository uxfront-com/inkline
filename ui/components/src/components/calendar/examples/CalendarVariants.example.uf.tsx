import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange } from "../types.ts";

/**
 * How each `variant` draws a picked range: `solid` fills its ends, `outline` rings them, `soft` tints
 * them over a thick line, and `subtle` tints and rings them. The days between look the same in all four.
 *
 * @category Components/Forms/Calendar
 */
export default function CalendarVariants() {
	const stay = ref<string | DateRange>({ start: "2026-12-15", end: "2026-12-18" });

	return (
		<div class="_display:flex _max-width:[100%] _flex-wrap:wrap _align-items:flex-start _gap:[2rem]">
			<ICalendar
				label="Your stay, solid"
				variant="solid"
				range={true}
				today="2026-12-10"
				v-model:value={stay.value}
			/>
			<ICalendar
				label="Your stay, outline"
				variant="outline"
				range={true}
				today="2026-12-10"
				v-model:value={stay.value}
			/>
			<ICalendar
				label="Your stay, soft"
				variant="soft"
				range={true}
				today="2026-12-10"
				v-model:value={stay.value}
			/>
			<ICalendar
				label="Your stay, subtle"
				variant="subtle"
				range={true}
				today="2026-12-10"
				v-model:value={stay.value}
			/>
		</div>
	);
}
