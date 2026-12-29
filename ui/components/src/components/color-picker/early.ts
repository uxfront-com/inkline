/**
 * What's in the server's field as the component starts, before the framework takes the markup over.
 * People may have entered a color while the script loaded, or the browser may have put one back as
 * they returned to the page.
 *
 * Read it during setup. Once the component has mounted it's too late, since Vue and some other
 * frameworks write the first value over it. There's nothing to read on the server, in a field people
 * can't change, or for a component that wasn't in the server's markup, whose field is a plain text
 * input with no `pattern`.
 */
export function earlyColor(id: string): string | undefined {
	const fields =
		globalThis.document?.querySelectorAll<HTMLInputElement>(
			'input[data-slot="control"]:is([type="color"], [pattern]):enabled:not([readonly])',
		) ?? [];
	return [...fields].find((field) => field.id === id)?.value;
}
