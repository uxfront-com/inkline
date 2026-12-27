// The page's one polite live region, for what a component says out loud, like a Button that starts
// loading. It has no framework in it: a component calls it with one of its own elements.
//
// Screen readers announce only changes to a region that's already in the page, so a component
// prepares it before it has anything to say. They also hear nothing outside an open modal dialog, so
// the region moves into the dialog people are in, and back out once it closes. A message for a region
// that was added or moved a moment ago waits until it has settled, since NVDA and JAWS miss text that
// arrives together with its region.
//
// Each message is a node of its own, kept for a few seconds, and the region isn't atomic, so two
// messages in a row are both heard, rather than the second replacing the first.
import { pageState } from "./page.ts";

/** How long a region has to be in place before it speaks, in milliseconds. */
const SETTLE = 100;
/** How long a message stays in the region, in milliseconds. */
const KEEP = 5000;

/** Puts the region where people can hear it, for the component `element` belongs to. */
export function prepareAnnouncer(element: Element): HTMLElement {
	const state = pageState();
	const region = (state.region ??= createRegion());
	state.users.add(element);
	count(region, state.users.size);
	const place = placeFor(element);
	if (region.parentElement !== place) {
		// What it last said belongs where it was said.
		region.replaceChildren();
		place.append(region);
		state.placedAt = performance.now();
	}
	return region;
}

/** Says `text` in the region, for the component `element` belongs to. */
export function announce(element: Element, text: string): void {
	// A new node each time, so the same message is announced again.
	const message = element.ownerDocument.createElement("div");
	message.textContent = text;
	prepareAnnouncer(element);
	pageState().waiting.push(message);
	deliver();
}

/**
 * Adds every waiting message once the region has settled where it is, and takes each out again later.
 * They go in together, since a timer for each could fire out of order.
 */
function deliver(): void {
	const { region, waiting, placedAt } = pageState();
	if (!region) {
		waiting.length = 0;
		return;
	}
	const wait = placedAt + SETTLE - performance.now();
	if (wait > 0) {
		// It may move again before then, so it checks again.
		setTimeout(deliver, wait);
		return;
	}
	for (const message of waiting.splice(0)) {
		region.append(message);
		setTimeout(() => message.remove(), KEEP);
	}
}

/** Lets go of the region, once the component `element` belongs to leaves the page. */
export function releaseAnnouncer(element: Element): void {
	const state = pageState();
	const { region, users } = state;
	if (!users.delete(element) || !region) {
		return;
	}
	count(region, users.size);
	if (users.size > 0) {
		return;
	}
	region.remove();
	state.region = undefined;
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
	created.setAttribute("aria-atomic", "false");
	// Visually hidden, but not with display: none, which would take it out of the accessibility tree.
	created.style.cssText =
		"position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
	return created;
}

/** Shows how many components use the region, in its `data-inkline-announcer`. */
function count(region: HTMLElement, users: number): void {
	region.setAttribute("data-inkline-announcer", String(users));
}
