// A harness parent. It renders one headless Calendar, bound to a date, with every prop but its size
// and its month left to its default.
import { ref } from "@uxfront/unframework";

import ICalendarBase from "../../../src/components/calendar/headless/ICalendarBase.uf.tsx";
import type { DateRange } from "../../../src/components/calendar/types.ts";

export interface CalendarBaseCaseProps {
	size?: "sm" | "md" | "lg";
}

export default function CalendarBaseCase({ size }: CalendarBaseCaseProps) {
	const value = ref<string | DateRange>("2026-12-23");

	return (
		<ICalendarBase
			label="Delivery date"
			today="2026-12-21"
			size={size}
			v-model:value={value.value}
		/>
	);
}
