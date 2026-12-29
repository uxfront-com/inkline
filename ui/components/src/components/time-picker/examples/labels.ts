import type { TimePickerLabels } from "../types.ts";

/** The Time Picker's words in the languages the examples show. */
export const german: TimePickerLabels = {
	open: "Uhrzeiten anzeigen",
	list: "Uhrzeiten",
	example: "Zum Beispiel {time}",
	notTime: "Geben Sie eine gültige Uhrzeit ein, zum Beispiel {time}",
	tooEarly: "Geben Sie {time} oder später ein",
	tooLate: "Geben Sie {time} oder früher ein",
	outside: "Geben Sie eine Uhrzeit von {from} bis {to} ein",
	unavailable: "Nicht verfügbar",
	result: "{count} Uhrzeit",
	results: "{count} Uhrzeiten",
};

export const persian: TimePickerLabels = {
	open: "نمایش ساعت‌ها",
	list: "ساعت‌ها",
	example: "برای مثال {time}",
	notTime: "یک ساعت درست وارد کنید، مانند {time}",
	tooEarly: "{time} یا بعد از آن را وارد کنید",
	tooLate: "{time} یا قبل از آن را وارد کنید",
	outside: "ساعتی از {from} تا {to} وارد کنید",
	unavailable: "در دسترس نیست",
	result: "{count} ساعت",
	results: "{count} ساعت",
};
