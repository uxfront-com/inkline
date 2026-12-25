import type { NumberInputLabels } from "../types.ts";

/** The Number Input's words, in the languages the examples show. */
export const german: NumberInputLabels = {
	increase: "{name} erhöhen",
	decrease: "{name} verringern",
	notNumber: "Geben Sie eine Zahl ein, zum Beispiel {example}",
	notWhole: "Geben Sie eine ganze Zahl ein",
	between: "Geben Sie {low} oder {high} ein",
	tooLow: "Geben Sie {min} oder mehr ein",
	tooHigh: "Geben Sie {max} oder weniger ein",
	tooLong: "Geben Sie höchstens 15 Ziffern ein",
};

export const persian: NumberInputLabels = {
	increase: "افزایش {name}",
	decrease: "کاهش {name}",
	notNumber: "یک عدد وارد کنید، مانند {example}",
	notWhole: "یک عدد صحیح وارد کنید",
	between: "{low} یا {high} را وارد کنید",
	tooLow: "{min} یا بیشتر وارد کنید",
	tooHigh: "{max} یا کمتر وارد کنید",
	tooLong: "حداکثر ۱۵ رقم وارد کنید",
};
