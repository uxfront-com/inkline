// What the examples show for a value. A page formats its own, with `Intl` where the server and the
// browser agree on the language.

/** A number of minutes as a time of day, like `7:30 PM`. */
export function timeOf(minutes: number): string {
	const hours = Math.floor(minutes / 60);
	const rest = String(minutes % 60).padStart(2, "0");
	return `${String(hours % 12 || 12)}:${rest} ${hours < 12 ? "AM" : "PM"}`;
}

/** What people typed, from 0 to 1,000, or the last amount when it isn't a number. */
export function amountOf(typed: string, last: number): number {
	const amount = Number(typed.trim() || Number.NaN);
	return Number.isFinite(amount) ? Math.min(1000, Math.max(0, Math.round(amount))) : last;
}

/** A whole number in the digits Egypt writes with, like `٢٠`. */
export function arabic(amount: number): string {
	return String(amount).replaceAll(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩".charAt(Number(digit)));
}
