// What a Table does in the page, with no framework in it: where people are, keeping them in view,
// and a press with nothing to select. When the control they were on goes, like "Try again" or a
// deleted row's button, focus would drop to the top of the page. The table takes it instead, and
// says its name.

/** Follows focus in a table's scroll region until the function it returns is called. */
export function followFocus(region: HTMLElement): () => void {
	const table = region.querySelector("table");
	const controller = new AbortController();
	const { signal } = controller;
	/** The control people are on, until they leave it. */
	let held: Element | undefined;

	region.addEventListener(
		"focusin",
		(event) => {
			held = event.target as Element;
		},
		{ signal },
	);
	region.addEventListener(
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

	// Hears of every control that goes, whether its row goes too or its cell shows something else.
	const removals = new MutationObserver(() => {
		if (!table || !held || held.isConnected) {
			return;
		}
		held = undefined;
		// An app that has already moved focus somewhere better keeps it there.
		if (document.activeElement && document.activeElement !== document.body) {
			return;
		}
		table.setAttribute("tabindex", "-1");
		table.addEventListener("blur", () => table.removeAttribute("tabindex"), { once: true });
		table.focus();
	});
	if (table) {
		removals.observe(table, { childList: true, subtree: true });
	}

	return () => {
		controller.abort();
		removals.disconnect();
	};
}

/**
 * Says whether the region has to be a tab stop, and tells the browser how much of it the sticky
 * header and names cover, so it scrolls a focused control clear of them. The recipe has a guess for
 * before this runs, and a header can wrap.
 */
export function measureRegion(region: HTMLElement): boolean {
	const root = region.parentElement;
	const header = region.querySelector<HTMLElement>('[data-slot="head"]');
	const name = header?.querySelector<HTMLElement>('[data-slot="column"]');
	const sticksTop = root?.hasAttribute("data-sticky-header") && header;
	const sticksStart = root?.hasAttribute("data-sticky-column") && name;
	region.style.scrollPaddingBlockStart = sticksTop ? `${header.offsetHeight}px` : "";
	region.style.scrollPaddingInlineStart = sticksStart ? `${name.offsetWidth}px` : "";
	// A pixel of rounding isn't worth a tab stop. While the region has focus it stays one, since
	// taking its tabindex away would drop people at the top of the page.
	return (
		region.scrollWidth > region.clientWidth + 1 ||
		region.scrollHeight > region.clientHeight + 1 ||
		document.activeElement === region
	);
}

/**
 * Leaves the header's checkbox as it was when it's pressed with no rows in the table. There's
 * nothing to select, so no state changes, and the box would stay checked over the rows that come.
 */
export function ignoreEmptySelectAll(region: HTMLElement): void {
	region.addEventListener(
		"click",
		(event) => {
			const box = (event.target as Element).closest('[data-slot="head"] [data-slot="check"] input');
			if (box && !region.querySelector('[data-slot="row"]')) {
				// The browser puts the box back. React would hear the press before it does.
				event.preventDefault();
				event.stopPropagation();
			}
		},
		{ capture: true },
	);
}
