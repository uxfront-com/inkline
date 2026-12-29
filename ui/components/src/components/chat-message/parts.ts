// Hides a message's part that has nothing in it, with no framework in it. Only `IChatMessageBase`
// calls it, from its `onMounted`.
//
// A component can't tell what fills its slots: a default slot looks filled on Angular and Qwik either
// way, and a template leaves a space around words that haven't arrived. CSS can't either, since `:empty`
// doesn't match a space. So this reads what was drawn, or a reply that failed before its first word
// would show an empty bubble.

const PARTS =
	':scope > [data-slot="body"] > :is([data-slot="content"], [data-slot="actions"]), :scope > [data-slot="avatar"]';

/** Nothing to read or look at, like a space, or a paragraph still without its first word. */
function isBlank(node: Node): boolean {
	if (node.nodeType === Node.TEXT_NODE) {
		return !node.textContent?.trim();
	}
	if (node.nodeType !== Node.ELEMENT_NODE) {
		return true;
	}
	return (node as Element).localName === "p" && [...node.childNodes].every(isBlank);
}

/**
 * Hides the empty parts of the message `root`, now and as its content changes. The observer goes with
 * the element, so there's nothing to stop.
 */
export function hideEmptyParts(root: HTMLElement): void {
	const update = () => {
		for (const part of root.querySelectorAll<HTMLElement>(PARTS)) {
			part.hidden = [...part.childNodes].every(isBlank);
		}
	};
	update();
	new MutationObserver(update).observe(root, {
		childList: true,
		characterData: true,
		subtree: true,
	});
}
