import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import type { DateRange } from "../../calendar/types.ts";
import IDatePicker from "../styled/IDatePicker.uf.tsx";

// Room below the field, so its calendar opens whole in a frame as tall as the example.
/**
 * A stay over two months, typed or picked, with the value it binds. Each end has a label of its own, and
 * `ariaLabel` names the two together.
 *
 * @requires interactivity
 * @category Components/Forms/Date Picker
 */
export default function DatePickerRange() {
	const stay = ref<string | DateRange>({ start: "2026-12-28", end: "2027-01-03" });

	return (
		<div class="_display:flex _flex-direction:column _gap:sm _width:full _max-width:[28rem] _padding-bottom:[24rem] _font-size:sm">
			<IDatePicker
				id="stay"
				ariaLabel="Your stay"
				range={true}
				months={2}
				today="2026-12-21"
				min="2026-12-21"
				v-model:value={stay.value}
			/>
			<p class="_margin:0 _overflow-wrap:anywhere">{JSON.stringify(stay.value)}</p>
		</div>
	);
}
