// What's on in a Toggle Group, with no framework in it, so the markup reads the same on every target.
// Unframework refuses a helper function inside a component's file.

/** Whether `option` is on. */
export function isOn(value: string | Array<string>, option: string): boolean {
	return Array.isArray(value) ? value.includes(option) : value === option;
}

/** What a press on `option` leaves on: a new array, in the order people turned the items on. */
export function toggled(value: string | Array<string>, option: string): Array<string> {
	const on = Array.isArray(value) ? value : [];
	return on.includes(option) ? on.filter((other) => other !== option) : [...on, option];
}

/** The one value that's on, or `""` for none. */
export function oneOn(value: string | Array<string>): string {
	return typeof value === "string" ? value : "";
}
