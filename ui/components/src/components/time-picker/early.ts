/**
 * What's in the server's native time field as the component starts, before the framework takes the
 * markup over. People may have entered a time while the script loaded, or the browser may have put
 * one back as they returned to the page.
 *
 * Read it during setup. Once the component has mounted it's too late, since Vue and some other
 * frameworks write the first value over it. Qwik runs the setup on the server alone, and writes
 * nothing as the page resumes, so read it there once the component has mounted. There's nothing to
 * read on the server, or for a component that wasn't in the server's markup.
 */
export function earlyTime(id: string): string | undefined {
	const fields =
		globalThis.document?.querySelectorAll<HTMLInputElement>(
			'input[type="time"][data-slot="control"]',
		) ?? [];
	// A browser may add the seconds, which are always 00 here.
	return [...fields].find((field) => field.id === id)?.value.slice(0, 5);
}
