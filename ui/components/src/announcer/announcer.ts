// The page's one polite live region, for what a component says out loud, like a Button that starts
// loading. It has no framework in it: a component calls it with one of its own elements.
//
// Screen readers announce only changes to a region that's already in the page, so a component
// prepares it before it has anything to say. They also hear nothing outside an open modal dialog, so
// the region moves into the dialog people are in, and back out once it closes.

/** The region. It's kept here too, so it outlives a dialog that leaves the page with it inside. */
let region: HTMLElement | undefined;
/** One element of each component that uses the region. The last one to leave removes it. */
const users = new Set<Element>();

/** Puts the region where people can hear it, for the component `element` belongs to. */
export function prepareAnnouncer(element: Element): HTMLElement {
	region ??= createRegion();
	users.add(element);
	count(region);
	const place = placeFor(element);
	if (region.parentElement !== place) {
		// What it last said belongs where it was said.
		region.replaceChildren();
		place.append(region);
	}
	return region;
}

/** Says `text` in the region, for the component `element` belongs to. */
export function announce(element: Element, text: string): void {
	// A new node each time, so the same message is announced again.
	const message = element.ownerDocument.createElement("div");
	message.textContent = text;
	prepareAnnouncer(element).replaceChildren(message);
}

/** Lets go of the region, once the component `element` belongs to leaves the page. */
export function releaseAnnouncer(element: Element): void {
	if (!users.delete(element) || !region) {
		return;
	}
	count(region);
	if (users.size > 0) {
		return;
	}
	region.remove();
	region = undefined;
}

/**
 * The open dialog around the focused control, or else the one around the component, or else the
 * page. The order of the dialogs in the page doesn't say which one is on top.
 */
function placeFor(element: Element): Element {
	const { activeElement, body } = element.ownerDocument;
	return activeElement?.closest("dialog[open]") ?? element.closest("dialog[open]") ?? body;
}

function createRegion(): HTMLElement {
	const created = document.createElement("div");
	created.setAttribute("role", "status");
	// Visually hidden, but not with display: none, which would take it out of the accessibility tree.
	created.style.cssText =
		"position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
	return created;
}

/** Shows how many components use the region, in its `data-inkline-announcer`. */
function count(element: HTMLElement): void {
	element.setAttribute("data-inkline-announcer", String(users.size));
}
