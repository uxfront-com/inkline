import type { FormError } from "../../../src/components/form/types";

export const formElement = () => document.getElementById("form") as HTMLFormElement;

/** What the form would send for this name, as text. */
export const valueIn = (name: string): string => {
	const value = new FormData(formElement()).get(name);
	return typeof value === "string" ? value : "";
};

export const errorOf = (errors: Array<FormError>, name: string): string | undefined =>
	errors.find((error) => error.name === name)?.message;

const has = (name: string) => new FormData(formElement()).has(name);

/** Every error in the form right now, in the fields' order. */
export function check(): Array<FormError> {
	const found: Array<FormError> = [];
	if (!valueIn("name")) {
		found.push({ name: "name", message: "Enter your name" });
	}
	if (!valueIn("email").includes("@")) {
		found.push({ name: "email", message: "Enter an email address, like name@example.com" });
	}
	if (!has("delivery")) {
		found.push({ name: "delivery", message: "Pick a delivery" });
	}
	if (!has("days")) {
		found.push({ name: "days", message: "Pick a day" });
	}
	if (!valueIn("plan")) {
		found.push({ name: "plan", message: "Pick a plan" });
	}
	if (has("company") && !valueIn("company")) {
		found.push({ name: "company", message: "Enter your company" });
	}
	return found;
}

/** How long the server takes, so a test has time to press again. */
const SERVER_DELAY = 400;

/** What the server says about a form that passed the page's check. The name picks the answer. */
export async function send(): Promise<Array<FormError>> {
	const name = valueIn("name");
	await new Promise((done) => {
		setTimeout(done, SERVER_DELAY);
	});
	if (name === "offline") {
		throw new Error("The request failed");
	}
	if (name === "full") {
		return [
			{ message: "This event is full" },
			{ name: "email", message: "This email address is taken" },
		];
	}
	if (name === "taken") {
		return [{ name: "email", message: "This email address is taken" }];
	}
	if (name === "refused") {
		return [{ name: "password", message: "That password doesn't match" }];
	}
	return [];
}
