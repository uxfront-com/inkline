import type { FormError } from "../types";

/** What's wrong with what a form would send, or nothing. */
export type Check = (data: FormData) => string | undefined;
/** Each control's check, by its `name`, in the fields' order. */
export type Checks = Record<string, Check>;

/** What a control would send, as text. */
export const textOf = (data: FormData, name: string): string => {
	const value = data.get(name);
	return typeof value === "string" ? value : "";
};

export const checkName: Check = (data) =>
	textOf(data, "name").trim() ? undefined : "Enter your name";

export const checkEmail: Check = (data) =>
	/^\S+@\S+\.\S+$/.test(textOf(data, "email"))
		? undefined
		: "Enter an email address, like name@example.com";

/** What the form with this `id` would send. */
export const dataOf = (form: string): FormData =>
	new FormData(document.getElementById(form) as HTMLFormElement);

/** Everything wrong in a form, in the fields' order. Each control's `id` starts with the form's. */
export function findErrors(form: string, checks: Checks): Array<FormError> {
	const data = dataOf(form);
	return Object.entries(checks).flatMap(([name, check]): Array<FormError> => {
		const message = check(data);
		return message ? [{ name, id: `${form}-${name}`, message }] : [];
	});
}

/**
 * The list with one control's error replaced by what's wrong with it now, in the fields' order. When
 * nothing changed, it's the same list, so nothing renders again.
 */
export function replaceError(
	errors: Array<FormError>,
	name: string,
	found: Array<FormError>,
	order: Array<string>,
): Array<FormError> {
	const now = found.filter((error) => error.name === name);
	if (messageFor(errors, name) === now[0]?.message) return errors;
	const place = (error: FormError) => (error.name ? order.indexOf(error.name) : -1);
	return [...errors.filter((error) => error.name !== name), ...now].sort(
		(a, b) => place(a) - place(b),
	);
}

export const messageFor = (errors: Array<FormError>, name: string): string | undefined =>
	errors.find((error) => error.name === name)?.message;

/** Stands in for a server that takes a moment. */
export const wait = (time: number): Promise<void> =>
	new Promise((resolve) => {
		setTimeout(resolve, time);
	});
