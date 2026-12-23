import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICalendar from "../styled/ICalendar.uf.tsx";
import type { DateRange } from "../types.ts";

/**
 * Buttons of the page's own that set a range. The Calendar turns to it, and drops a range people had
 * half picked.
 *
 * @requires interactivity
 * @category Components/Forms/Calendar
 */
export default function CalendarPresets() {
	const period = ref<string | DateRange>({ start: "2026-12-15", end: "2026-12-21" });
	const month = ref("2026-12-01");

	return (
		<div class="_display:flex _max-width:[100%] _flex-wrap:wrap _align-items:flex-start _gap:[1.5rem]">
			<div class="_display:flex _flex-direction:column _gap:[0.5rem]">
				<IButton
					label="Last 7 days"
					variant="outline"
					color="neutral"
					size="sm"
					onClick={() => {
						period.value = { start: "2026-12-15", end: "2026-12-21" };
					}}
				/>
				<IButton
					label="This month"
					variant="outline"
					color="neutral"
					size="sm"
					onClick={() => {
						period.value = { start: "2026-12-01", end: "2026-12-21" };
					}}
				/>
				<IButton
					label="Last quarter"
					variant="outline"
					color="neutral"
					size="sm"
					onClick={() => {
						period.value = { start: "2026-07-01", end: "2026-09-30" };
					}}
				/>
			</div>
			<ICalendar
				label="Report period"
				range={true}
				today="2026-12-21"
				max="2026-12-21"
				v-model:value={period.value}
				v-model:month={month.value}
			/>
		</div>
	);
}
