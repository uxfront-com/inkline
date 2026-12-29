// Where focus goes after a question. It's the Open Components reference's own, so fix a bug here there
// too.
import type { Question } from "./confirm.ts";

/**
 * How long to look for a lost focus, in milliseconds. The row that asked often leaves after the answer,
 * in the code that waited for it.
 */
const WATCH = 1000;

/** Where focus went last when its asker was gone, so a question asked right after can still choose its own place. */
const standsIn: { element: Element | null } = { element: null };

export const nextFrame = () =>
	new Promise((resolve) => {
		requestAnimationFrame(resolve);
	});

/** Resolves once the dialog has closed, given focus back and let the code that asked run. */
export async function dialogClosed(dialog: HTMLDialogElement): Promise<void> {
	while (dialog.isConnected && dialog.open) {
		await nextFrame();
	}
	await nextFrame();
}

/**
 * Keeps focus from falling to the top of the page after a question. The Dialog gives it back to what
 * asked. When that's gone, or goes within a second, it moves to what `returnFocus` gives, or the nearest
 * thing left around it. It stops as soon as people press or type, since focus is then theirs.
 */
export async function keepFocus(question: Question): Promise<void> {
	const moved = new AbortController();
	for (const type of ["pointerdown", "keydown"]) {
		document.addEventListener(type, () => moved.abort(), { capture: true, signal: moved.signal });
	}
	const { element } = question.asker;
	const until = performance.now() + WATCH;
	for (; performance.now() < until && !moved.signal.aborted; await nextFrame()) {
		const { activeElement, body } = document;
		if (element && activeElement === element) {
			continue;
		}
		// Chrome leaves focus on the button people pressed for a frame after the dialog hides it.
		const hidden = activeElement?.closest("dialog:not([open])");
		const lost =
			!activeElement || activeElement === body || activeElement === standsIn.element || hidden;
		if (!lost) {
			break;
		}
		// Safari's Dialog had nothing to give focus back to, so what asked may still be there to take it.
		if (!takesFocus(element)) {
			findPlace(question);
			break;
		}
	}
	moved.abort();
}

function findPlace({ options, asker }: Question): void {
	const chosen = chosenPlace(options.returnFocus);
	if (takesFocus(chosen)) {
		standsIn.element = chosen;
		return;
	}
	// These hold what asked, which people could see, so the page stays where it was.
	const places = [...asker.around, document.querySelector("main"), document.querySelector("h1")];
	standsIn.element = places.find((place) => takesFocus(place, { preventScroll: true })) ?? null;
}

/** What `returnFocus` gives, or nothing when it throws. */
function chosenPlace(returnFocus: Question["options"]["returnFocus"]): Element | null {
	try {
		return returnFocus?.() ?? null;
	} catch (error) {
		if (process.env.NODE_ENV !== "production") {
			console.error("[confirmDialog] returnFocus failed:", error);
		}
		return null;
	}
}

/**
 * Focuses an element, and says whether it worked. One that has left the page or doesn't show takes no
 * focus. One that people can't tab to, like a list, gets a `tabindex` until focus moves on.
 */
function takesFocus(element: Element | null, options?: FocusOptions): boolean {
	const target = element as HTMLElement | null;
	if (!target?.isConnected) {
		return false;
	}
	target.focus(options);
	if (document.activeElement === target) {
		return true;
	}
	if (target.hasAttribute("tabindex")) {
		return false;
	}
	target.setAttribute("tabindex", "-1");
	target.focus(options);
	if (document.activeElement !== target) {
		target.removeAttribute("tabindex");
		return false;
	}
	target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
	return true;
}
