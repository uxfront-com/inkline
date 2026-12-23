import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange } from "../types.ts";

/**
 * The same month in the three sizes: `sm` for a narrow panel, `md`, the default, and `lg` for a page
 * that's about picking the date.
 *
 * @category Components/Forms/Calendar
 */
export default function CalendarSizes() {
	const date = ref<string | DateRange>("2026-12-23");
	const month = ref("2026-12-01");

	return (
		<div class="_display:flex _max-width:[100%] _flex-wrap:wrap _align-items:flex-start _gap:[2rem]">
			<ICalendar
				label="Delivery date, small"
				size="sm"
				today="2026-12-21"
				v-model:value={date.value}
				v-model:month={month.value}
			/>
			<ICalendar
				label="Delivery date, medium"
				size="md"
				today="2026-12-21"
				v-model:value={date.value}
				v-model:month={month.value}
			/>
			<ICalendar
				label="Delivery date, large"
				size="lg"
				today="2026-12-21"
				v-model:value={date.value}
				v-model:month={month.value}
			/>
		</div>
	);
}
