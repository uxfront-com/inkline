import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange } from "../types.ts";

// `month` is bound, and so is `value`, since an example has to look the same whenever it's built.
/**
 * A Calendar for a delivery date, with every other prop left to its default. It opens on a month of its
 * own, and the browser marks its own today.
 *
 * @category Components/Forms/Calendar
 */
export default function CalendarPlayground() {
	const date = ref<string | DateRange>("");
	const month = ref("2030-03-01");

	return <ICalendar label="Delivery date" v-model:value={date.value} v-model:month={month.value} />;
}
