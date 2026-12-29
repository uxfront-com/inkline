import type { FormError } from "../types";

// The part of Standard Schema (https://standardschema.dev/schema) a form needs, copied, as the project
// suggests, so nothing has to be installed. Zod, Valibot and ArkType schemas all fit it.
export interface StandardSchema<Output = unknown> {
	readonly "~standard": {
		readonly version: 1;
		readonly vendor: string;
		readonly validate: (value: unknown) => Result<Output> | Promise<Result<Output>>;
	};
}
type Result<Output> =
	| { readonly value: Output; readonly issues?: undefined }
	| { readonly issues: ReadonlyArray<Issue> };
interface Issue {
	readonly message: string;
	readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }> | undefined;
}

/** What a schema finds wrong with a form's values, as the list a Form takes. */
export async function errorsFrom(
	schema: StandardSchema,
	data: FormData,
): Promise<Array<FormError>> {
	const result = await schema["~standard"].validate(Object.fromEntries(data));
	return (result.issues ?? []).map(({ message, path = [] }) => {
		const name = path.map((part) => String(typeof part === "object" ? part.key : part)).join(".");
		return name ? { name, message } : { message };
	});
}

/** A small schema for a table at a restaurant, written out by hand. */
export const booking: StandardSchema<{ guests: number; date: string }> = {
	"~standard": {
		version: 1,
		vendor: "example",
		validate(value) {
			const { guests, date } = value as Record<string, string | undefined>;
			const issues: Array<Issue> = [];
			if (!(Number(guests) >= 1 && Number(guests) <= 8)) {
				issues.push({ path: ["guests"], message: "Enter a number of guests from 1 to 8" });
			}
			if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
				issues.push({ path: ["date"], message: "Enter a date, like 2027-03-14" });
				return { issues };
			}
			return issues.length > 0 ? { issues } : { value: { guests: Number(guests), date } };
		},
	},
};
