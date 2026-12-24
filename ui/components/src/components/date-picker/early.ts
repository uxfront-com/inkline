/**
 * What's in the server's native date fields as the component starts, before the framework takes the
 * markup over. People may have entered a date while the script loaded, or the browser may have put
 * one back as they returned to the page.
 *
 * Read it during setup. Once the component has mounted it's too late, since Vue and some other
 * frameworks write the first value over it. There's nothing to read on the server, or for a
 * component that wasn't in the server's markup.
 */
export function earlyDates(id: string) {
	const start = nativeDate(id);
	return start === undefined ? undefined : { start, end: nativeDate(`${id}-end`) ?? "" };
}

function nativeDate(id: string) {
	const fields =
		globalThis.document?.querySelectorAll<HTMLInputElement>(
			'input[type="date"][data-slot="control"]',
		) ?? [];
	return [...fields].find((field) => field.id === id)?.value;
}
