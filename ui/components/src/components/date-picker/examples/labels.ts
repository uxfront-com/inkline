import {
	german as germanCalendar,
	persian as persianCalendar,
} from "../../calendar/examples/labels";
import type { DatePickerLabels } from "../types.ts";

/** The Date Picker's own words, and its Calendar's, in the languages the examples show. */
export const german: DatePickerLabels = {
	...germanCalendar,
	open: "Datum wählen",
	change: "Datum ändern, {date}",
	close: "Schließen",
	start: "Startdatum",
	end: "Enddatum",
	example: "Zum Beispiel {date}",
	notDate: "Geben Sie ein gültiges Datum ein, zum Beispiel {date}",
	tooEarly: "Geben Sie den {date} oder ein späteres Datum ein",
	tooLate: "Geben Sie den {date} oder ein früheres Datum ein",
	endFirst: "Geben Sie ein Enddatum ein, das nicht vor dem Startdatum liegt",
	crosses: "Einige dieser Tage sind nicht verfügbar",
	missingStart: "Geben Sie ein Startdatum ein",
	missingEnd: "Geben Sie ein Enddatum ein",
};

export const persian: DatePickerLabels = {
	...persianCalendar,
	open: "انتخاب تاریخ",
	change: "تغییر تاریخ، {date}",
	close: "بستن",
	start: "تاریخ شروع",
	end: "تاریخ پایان",
	example: "برای مثال {date}",
	notDate: "یک تاریخ درست وارد کنید، مانند {date}",
	tooEarly: "{date} یا بعد از آن را وارد کنید",
	tooLate: "{date} یا قبل از آن را وارد کنید",
	endFirst: "تاریخ پایان نباید قبل از تاریخ شروع باشد",
	crosses: "بعضی از این روزها در دسترس نیستند",
	missingStart: "تاریخ شروع را وارد کنید",
	missingEnd: "تاریخ پایان را وارد کنید",
};
