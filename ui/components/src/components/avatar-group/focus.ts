// Where focus goes when the face, the name or the count that has it leaves an Avatar Group, with no
// framework in it. The browser would drop it to the top of the page, and keyboard users would have to
// start over. Only `IAvatarGroupBase` imports it, once it's in the page.

const CONTROL = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** What has focus in the group, and its place among the faces and the panel's names, or -1. */
interface Place {
	element: HTMLElement;
	item: number;
	row: number;
}

/** Keeps focus in the group as its people come and go, until the function it returns is called. */
export function keepFocus(root: HTMLElement): () => void {
	const { ownerDocument: page } = root;
	let place: Place | undefined;

	const parts = (slot: string) => [...root.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)];
	const note = () => {
		const element = page.activeElement as HTMLElement | null;
		const within = (slot: string) => parts(slot).findIndex((part) => part.contains(element));
		place =
			element && root.contains(element)
				? { element, item: within("item"), row: within("row") }
				: undefined;
	};

	// It hears of every change to the markup right after it's made, before the wait below ends.
	const changes = new MutationObserver(() => {
		const nowhere = !page.activeElement || page.activeElement === page.body;
		if (place && nowhere) {
			restore(root, place, parts);
		}
		note();
	});
	changes.observe(root, { childList: true, subtree: true });

	const forget = () => {
		// Focus that people take away themselves is gone for good. The wait tells it from focus that a
		// change to the group took, which is back by then.
		setTimeout(note);
	};
	root.addEventListener("focusin", note);
	root.addEventListener("focusout", forget);

	return () => {
		changes.disconnect();
		root.removeEventListener("focusin", note);
		root.removeEventListener("focusout", forget);
	};
}

function restore(
	root: HTMLElement,
	{ element, item, row }: Place,
	parts: (slot: string) => Array<HTMLElement>,
): void {
	// A face that only changed places can lose focus as the browser moves it, and gets it back.
	if (root.contains(element) && focus(element)) {
		return;
	}
	const items = parts("item");
	const rows = parts("row");
	const at = item < 0 ? items.length : item;
	// What's now in its place, then the count, then the nearest one before it.
	const candidates = [
		...(row < 0 ? [] : [...rows.slice(row), ...rows.slice(0, row).reverse()]),
		...items.slice(at),
		...parts("count"),
		...items.slice(0, at).reverse(),
	];
	if (candidates.some((part) => focus(controlIn(part)))) {
		return;
	}
	// The list takes focus only for as long as it holds it, so it never stops a click or a Tab.
	const [list] = parts("list");
	if (list) {
		list.setAttribute("tabindex", "-1");
		list.addEventListener("blur", () => list.removeAttribute("tabindex"), { once: true });
		list.focus();
	}
}

function controlIn(part: HTMLElement): HTMLElement | null {
	return part.matches(CONTROL) ? part : part.querySelector<HTMLElement>(CONTROL);
}

/** Focuses `target`, and says whether it took focus: a name in a closed panel can't. */
function focus(target: HTMLElement | null): boolean {
	target?.focus();
	return target !== null && target.ownerDocument.activeElement === target;
}
