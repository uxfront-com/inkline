import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange } from "../types.ts";
import { arabic, german, persian } from "./labels";

/**
 * The same date in German, in Arabic and in Persian. `locale` sets the names, the digits, the first day
 * of the week and the months, which in Persian are its own, and `labels` the Calendar's words. The page's
 * `dir` mirrors it.
 *
 * @category Components/Forms/Calendar
 */
export default function CalendarLanguages() {
	const date = ref<string | DateRange>("2026-12-23");

	return (
		<div class="_display:flex _max-width:[100%] _flex-wrap:wrap _align-items:flex-start _gap:[2rem]">
			<ICalendar
				label="Liefertermin"
				locale="de-DE"
				labels={german}
				today="2026-12-21"
				v-model:value={date.value}
			/>
			<ICalendar
				label="تاريخ التسليم"
				locale="ar-EG"
				dir="rtl"
				labels={arabic}
				today="2026-12-21"
				v-model:value={date.value}
			/>
			<ICalendar
				label="تاریخ تحویل"
				locale="fa-IR"
				dir="rtl"
				labels={persian}
				today="2026-12-21"
				v-model:value={date.value}
			/>
		</div>
	);
}
