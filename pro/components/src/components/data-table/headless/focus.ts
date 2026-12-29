// Where focus goes when the control people are on leaves the Data Table, like a bulk action whose bar
// closes once it has run. It would drop to the top of the page, so the table takes it and says its
// name, as the free Table does for a control in a row.

/** Follows focus inside `root` until the function it returns is called. */
export function followFocus(root: HTMLElement): () => void {
	const controller = new AbortController();
	const { signal } = controller;
	/** The control people are on, until they leave it. */
	let held: Element | undefined;

	root.addEventListener(
		"focusin",
		(event) => {
			held = event.target as Element;
		},
		{ signal },
	);
	root.addEventListener(
		"focusout",
		() => {
			// A control loses focus when it's removed too, so this looks once the page has settled.
			queueMicrotask(() => {
				if (held?.isConnected && document.activeElement !== held) {
					held = undefined;
				}
			});
		},
		{ signal },
	);

	const removals = new MutationObserver(() => {
		if (!held || held.isConnected) {
			return;
		}
		held = undefined;
		const table = root.querySelector("table");
		// An app that has already moved focus somewhere better keeps it there.
		if (!table || (document.activeElement && document.activeElement !== document.body)) {
			return;
		}
		table.setAttribute("tabindex", "-1");
		table.addEventListener("blur", () => table.removeAttribute("tabindex"), { once: true });
		table.focus();
	});
	removals.observe(root, { childList: true, subtree: true });

	return () => {
		controller.abort();
		removals.disconnect();
	};
}
