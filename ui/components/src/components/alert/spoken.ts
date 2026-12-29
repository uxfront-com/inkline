// What a polite alert, empty state or chat message says in the live region, read from what it shows.
// It has no framework in it. `IAlertBase` and `IEmptyStateBase` call it as they mount, and
// `IChatMessageBase` does too, and again each time its message is finished.

/** The displays that keep an element's text in the sentence around it. */
const INLINE = /^(inline|contents|ruby)/;
/** A sentence's end, in the scripts that mark one, with any quote or bracket that closes after it. */
const SENTENCE_END = /[.!?:…。！？：؟।]["'”’»)\]]*$/;

/** Asked of each text's own parent, since something visible can be inside something that isn't. */
const isVisible = (element: Element) => getComputedStyle(element).visibility === "visible";

/**
 * What's folded away is there for people who open it. A closed `<details>` keeps its content's
 * `display`, so its style can't tell.
 */
const isFolded = (node: Node) =>
	node.nodeName !== "SUMMARY" && node.parentElement?.matches("details:not([open])");

/**
 * An alert's `content` as someone would read it out: its type, then its heading and its message, like
 * "Success: Payment received. Your plan is active." Empty when it has no heading and no message.
 */
export function spoken(content: HTMLElement): string {
	const type = content.querySelector<HTMLElement>(':scope > [data-slot="type"]');
	const text = sentences(content, type);
	return type && text ? `${type.textContent.trim()} ${text}` : text;
}

/**
 * The text in `root`, less what's in `skipped`. `textContent` alone joins one block to the next, like
 * "Payment receivedYour plan is active", so each block ends as a sentence. It leaves out what screen
 * readers don't read and what's folded away, and reads an image's `alt`.
 */
function sentences(root: HTMLElement, skipped: HTMLElement | null): string {
	const lines: Array<string> = [];
	let line = "";
	const endLine = () => {
		lines.push(line);
		line = "";
	};
	const read = (node: Node) => {
		if (isFolded(node)) {
			return;
		}
		if (node.nodeType === Node.TEXT_NODE && node.parentElement && isVisible(node.parentElement)) {
			line += node.textContent ?? "";
		}
		if (node.nodeType !== Node.ELEMENT_NODE || node === skipped) {
			return;
		}
		const element = node as Element;
		const { display } = getComputedStyle(element);
		if (display === "none" || element.getAttribute("aria-hidden") === "true") {
			return;
		}
		const isBlock = !INLINE.test(display) || element.localName === "br";
		if (isBlock) {
			endLine();
		}
		if (element.localName === "img" && isVisible(element)) {
			line += element.getAttribute("alt") ?? "";
		}
		element.childNodes.forEach(read);
		if (isBlock) {
			endLine();
		}
	};
	root.childNodes.forEach(read);
	endLine();
	return lines
		.flatMap((words) => {
			const text = words.replaceAll(/\s+/g, " ").trim();
			return text && !SENTENCE_END.test(text) ? `${text}.` : text || [];
		})
		.join(" ");
}
