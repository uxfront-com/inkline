// What an App Layout does in the page, with no framework in it. It keeps one promise: the `<main>` takes
// focus from the skip link and from the keyboard, and never from a click. A `<main>` that took focus on a
// click on plain text would send the next `Tab` back to the top of the page's content.
//
// Without it every part is in place and the skip link is a plain link to the `<main>`'s `id`.

const connections = new WeakMap<HTMLElement, AbortController>();

const partOf = (frame: HTMLElement, slot: string) =>
	frame.querySelector<HTMLElement>(`:scope > [data-slot="${slot}"]`);
const isIn = (part: HTMLElement | null, target: EventTarget | null) =>
	part?.contains(target as Node | null) ?? false;

/** Listens on the frame and looks for the parts each time, so a framework can draw them again. */
export function connectSkipLink(frame: HTMLElement): void {
	const controller = new AbortController();
	const { signal } = controller;
	connections.set(frame, controller);
	frame.addEventListener("click", (event) => onSkip(frame, event), { signal });
	frame.addEventListener("mousedown", (event) => onPress(frame, event), { signal });
}

export function disconnectSkipLink(frame: HTMLElement): void {
	connections.get(frame)?.abort();
	connections.delete(frame);
}

function onSkip(frame: HTMLElement, event: MouseEvent): void {
	const main = partOf(frame, "main");
	if (!main || !isIn(partOf(frame, "skip-link"), event.target)) return;
	// A press with a modifier opens the link somewhere else, which is the browser's to do.
	if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
		return;
	// The link's own jump would leave a `#` in the address, and Back would then step through it.
	event.preventDefault();
	// A page's `<main>` takes focus only for this, and gives that up as focus moves on.
	if (!main.hasAttribute("tabindex")) {
		main.setAttribute("tabindex", "-1");
		main.addEventListener(
			"blur",
			() => {
				if (main.getAttribute("tabindex") === "-1") main.removeAttribute("tabindex");
			},
			{ once: true },
		);
	}
	main.focus({ preventScroll: true });
	// The page's scroll padding keeps the start of the content below a header that stays.
	main.scrollIntoView({ block: "start" });
}

/**
 * The browser gives focus to what takes it as the press starts. For that moment the `<main>` takes none,
 * so `Tab` goes on from where people pressed.
 */
function onPress(frame: HTMLElement, event: MouseEvent): void {
	const main = partOf(frame, "main");
	const tabindex = main?.getAttribute("tabindex");
	if (!main || !tabindex || !isIn(main, event.target)) return;
	main.removeAttribute("tabindex");
	// A region that scrolls takes focus from the keyboard again once the press is over.
	if (frame.dataset.scroll === "content") {
		setTimeout(() => main.setAttribute("tabindex", tabindex));
	}
}
