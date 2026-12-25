/**
 * What's in the server's native number field as the component starts, before the framework takes the
 * markup over. People may have typed a number while the script loaded, or the browser may have put
 * one back as they returned to the page.
 *
 * Read it during setup. Once the component has mounted it's too late, since Vue and some other
 * frameworks write the first value over it. There's nothing to read on the server, or for a
 * component that wasn't in the server's markup. Text that isn't a number reads as "", as the
 * browser keeps it to itself.
 */
export function earlyNumber(id: string) {
	const fields =
		globalThis.document?.querySelectorAll<HTMLInputElement>(
			'input[type="number"][data-slot="control"]',
		) ?? [];
	return [...fields].find((field) => field.id === id)?.value;
}
