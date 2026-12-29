import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import type { DateRange } from "../../calendar/types.ts";
import IDatePicker from "../styled/IDatePicker.uf.tsx";

// Room below the field, so its calendar opens whole in a frame as tall as the example.
/**
 * Buttons of the page's own that set a range, beside the Date Picker, which writes both dates.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerPresets() {
	const period = ref<string | DateRange>({ start: "2026-12-15", end: "2026-12-21" });

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:full _max-width:[28rem] _padding-bottom:[24rem]">
			<div class="_display:flex _flex-wrap:wrap _gap:xs">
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
			<IDatePicker
				id="period"
				ariaLabel="Report period"
				range={true}
				today="2026-12-21"
				max="2026-12-21"
				v-model:value={period.value}
			/>
		</div>
	);
}
