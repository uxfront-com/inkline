// A harness parent. It renders one Calendar with the props it's given, bound to a `value` and a `month`
// that start at `start`, `startRange` and `startMonth`, and buttons of the page's own that change them.
// `scenario` puts the Calendar somewhere else:
//
// - `default`: on its own, between `Before` and `After`.
// - `unbound`: with nothing bound.
// - `heading`: named by a heading.
// - `custom`: with a class, an id, a test id, an `animationend` listener and icons of its own.
// - `popover`: in a Popover.
// - `looks`: one in each variant and size.
//
// `#values` and `#months` list each change it reports, in order.
import { ref, watch } from "@uxfront/unframework";

import ICalendar from "../../../src/components/calendar/styled/ICalendar.uf.tsx";
import type { CalendarProps, DateRange } from "../../../src/components/calendar/types.ts";
import IPopover from "../../../src/components/popover/styled/IPopover.uf.tsx";

export interface CalendarCaseProps extends Omit<CalendarProps, "range" | "size"> {
	scenario?: "default" | "unbound" | "heading" | "custom" | "popover" | "looks";
	range?: boolean;
	start?: string;
	startRange?: DateRange;
	startMonth?: string;
	dir?: "ltr" | "rtl";
}

const show = (value: string | DateRange) =>
	typeof value === "string" ? value : `${value.start}/${value.end}`;

/** An equal value that isn't the same one, the way a page that renders again passes it. */
const copy = (value: string | DateRange): string | DateRange =>
	typeof value === "string" ? value : { start: value.start, end: value.end };

export default function CalendarCase({
	scenario = "default",
	start = "",
	startRange,
	startMonth = "",
	dir = "ltr",
	label = "Delivery date",
	range = false,
	min,
	max,
	unavailable,
	acrossUnavailable,
	today,
	locale,
	firstDay,
	months,
	caption,
	readonly,
	disabled,
	labels,
}: CalendarCaseProps) {
	const value = ref<string | DateRange>(startRange ?? start);
	const month = ref(startMonth);
	const values = ref<Array<string>>([]);
	const turned = ref<Array<string>>([]);
	const isRange = ref(range);
	const chosenSize = ref<"md" | "lg">("md");
	const ended = ref(0);
	watch(
		() => value.value,
		(next) => {
			values.value = [...values.value, show(next)];
		},
	);
	watch(
		() => month.value,
		(next) => {
			turned.value = [...turned.value, next];
		},
	);

	return (
		<div dir={dir}>
			<button type="button">Before</button>
			{scenario === "default" ? (
				<ICalendar
					label={label}
					range={isRange.value}
					min={min}
					max={max}
					unavailable={unavailable}
					acrossUnavailable={acrossUnavailable}
					today={today}
					locale={locale}
					firstDay={firstDay}
					months={months}
					caption={caption}
					readonly={readonly}
					disabled={disabled}
					size={chosenSize.value}
					labels={labels}
					v-model:value={value.value}
					v-model:month={month.value}
				/>
			) : null}
			{scenario === "unbound" ? <ICalendar label={label} today={today} /> : null}
			{scenario === "heading" ? (
				<>
					<h2 id="heading">Check-in</h2>
					<ICalendar ariaLabelledby="heading" today={today} />
				</>
			) : null}
			{scenario === "custom" ? (
				<ICalendar
					label={label}
					today={today}
					id="delivery"
					class="wide"
					data-testid="root"
					onAnimationend={() => {
						ended.value += 1;
					}}
				>
					{{
						previous: () => <i class="back" aria-hidden="true" />,
						next: () => <i class="on" aria-hidden="true" />,
					}}
				</ICalendar>
			) : null}
			{scenario === "popover" ? (
				<>
					<button type="button" id="trigger" popovertarget="date">
						Pick a date
					</button>
					<IPopover id="date" title="Delivery">
						<ICalendar label={label} today={today} v-model:value={value.value} />
					</IPopover>
				</>
			) : null}
			{scenario === "looks" ? (
				<>
					<ICalendar label="Solid" today={today} variant="solid" size="sm" />
					<ICalendar label="Outline" today={today} variant="outline" size="md" />
					<ICalendar label="Soft" today={today} variant="soft" size="lg" />
					<ICalendar label="Subtle" today={today} variant="subtle" />
				</>
			) : null}
			<button
				type="button"
				id="preset"
				onClick={() => {
					value.value = isRange.value ? { start: "2026-12-14", end: "2026-12-20" } : "2026-12-14";
				}}
			>
				Preset
			</button>
			<button
				type="button"
				id="far"
				onClick={() => {
					value.value = isRange.value ? { start: "2027-06-10", end: "2027-06-12" } : "2027-06-10";
				}}
			>
				Far
			</button>
			<button
				type="button"
				id="again"
				onClick={() => {
					value.value = copy(value.value);
					chosenSize.value = "lg";
				}}
			>
				The same value again
			</button>
			<button
				type="button"
				id="clear"
				onClick={() => {
					value.value = "";
				}}
			>
				Clear
			</button>
			<button
				type="button"
				id="march"
				onClick={() => {
					month.value = "2030-03-15";
				}}
			>
				March 2030
			</button>
			<button
				type="button"
				id="kind"
				onClick={() => {
					isRange.value = !isRange.value;
				}}
			>
				A date or a range
			</button>
			<output id="value">{show(value.value)}</output>
			<output id="values">{values.value.join(" ")}</output>
			<output id="months">{turned.value.join(" ")}</output>
			<output id="ended">{ended.value}</output>
		</div>
	);
}
