// What a Toolbar does in the page, with no framework in it: one tab stop for every tool, and the
// arrow keys between them. The tools don't know they're in a toolbar. The keys are the Open Components
// reference's own, so fix a bug in them there too.

/** What can be a tool. Anything else keeps its own keys and its own tab stop. */
const TOOL =
	'a, button, select, input:is([type="radio"], [type="checkbox"], [type="button"], [type="submit"], [type="reset"])';
/** A control that needs the arrow keys for itself, or takes text. */
const UNSUPPORTED =
	'textarea, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="spinbutton"], input:not([type="radio"], [type="checkbox"], [type="button"], [type="submit"], [type="reset"], [type="hidden"])';
/** What a tool opens. It can sit in the toolbar's markup, and what's in it isn't a tool. */
const LAYER = '[popover], dialog, [role="menu"], [role="listbox"], [role="dialog"]';
/** A tool whose menu or list is open. Focus can stay on the tool then, and the keys are the list's. */
const OPEN =
	'[aria-expanded="true"]:is([role="combobox"], [aria-haspopup="menu"], [aria-haspopup="listbox"])';

/** Whether the element or something around it matches, up to the toolbar and without it. */
function isInside(root: HTMLElement, element: Element, selector: string) {
	const match = element.closest(selector);
	return match !== null && match !== root && root.contains(match);
}

const inLayer = (root: HTMLElement, element: Element) => isInside(root, element, LAYER);

const isRadio = (element: Element | undefined): element is HTMLInputElement =>
	element?.matches('input[type="radio"]') ?? false;

// Radios without a name are each a group of one.
const inGroup = (radio: HTMLInputElement, other: Element) =>
	other === radio ||
	(isRadio(other) && radio.name !== "" && other.name === radio.name && other.form === radio.form);

// `hidden` counts even where a style like `display: flex` still draws the tool, since Chrome takes
// its focus away all the same.
const isVisible = (element: HTMLElement) =>
	!element.closest("[hidden]") && element.checkVisibility({ visibilityProperty: true });

// While the bar itself isn't drawn, like in a closed panel, no tool is visible. What hides a tool in
// the bar still counts, and what hides the bar doesn't. `visibility` is inherited, so a tool says
// something of its own only when it differs from the bar.
function isHiddenByItself(root: HTMLElement, element: HTMLElement) {
	if (isInside(root, element, "[hidden]")) {
		return true;
	}
	for (let one: HTMLElement | null = element; one && one !== root; one = one.parentElement) {
		if (getComputedStyle(one).display === "none") {
			return true;
		}
	}
	const { visibility } = getComputedStyle(element);
	return visibility !== "visible" && visibility !== getComputedStyle(root).visibility;
}

// An open native <select> keeps focus too. Browsers without `:open` don't say.
const hasOpenList = (tool: HTMLElement) =>
	tool.matches(OPEN) ||
	(tool.matches("select") && CSS.supports("selector(:open)") && tool.matches(":open"));

// The tool never sees a key the toolbar takes, or a menu's button would open its menu.
function take(event: KeyboardEvent) {
	event.preventDefault();
	event.stopPropagation();
}

/** What takes a connected toolbar's keys and tab stop away again. */
const connected = new WeakMap<HTMLElement, () => void>();

/** The controls in the toolbar that it doesn't support, for a warning in development. */
export function unsupported(root: HTMLElement): Array<Element> {
	return [...root.querySelectorAll(UNSUPPORTED)].filter((element) => !inLayer(root, element));
}

/** Gives the toolbar its keys and its one tab stop. */
export function connectToolbar(root: HTMLElement): void {
	disconnectToolbar(root);
	/** The tools as last seen, in the order they have in the page. */
	let tools: Array<HTMLElement> = [];
	/** The last tool used, which is where people come back to. */
	let current: HTMLElement | undefined;
	/** The tool that has focus. */
	let focused: HTMLElement | undefined;
	/** The key that's down, and the one that was down as the toolbar moved focus. */
	let down: string | undefined;
	let stale: string | undefined;
	/** Each tool's own `tabindex`, from before the toolbar wrote one. */
	const own = new Map<HTMLElement, string | null>();
	/** Every element whose size is watched, on show or not. */
	const watched = new Set<HTMLElement>();

	const controller = new AbortController();
	const { signal } = controller;
	const mutations = new MutationObserver(settle);
	// CSS can hide a tool with no change to the markup. Its size changes, though.
	const sizes = new ResizeObserver(refresh);

	const ownTabindex = (element: HTMLElement) =>
		own.has(element) ? own.get(element) : element.getAttribute("tabindex");

	function isTool(element: HTMLElement) {
		// Around the bar, these turn all of it off for a while, and it keeps its tools.
		if (
			element.matches(":disabled") ||
			isInside(root, element, '[aria-hidden="true"]') ||
			isInside(root, element, "[inert]")
		) {
			return false;
		}
		// A link with no `href` takes focus only when its own `tabindex` says so, and a button that
		// took itself out of the tab order belongs to another control.
		const tabindex = ownTabindex(element);
		return (
			tabindex !== "-1" &&
			(tabindex === "0" || !element.matches("a:not([href])")) &&
			(isVisible(root) ? isVisible(element) : !isHiddenByItself(root, element))
		);
	}

	// The browser stops on the radio that's on, and on no other radio of its group. When that one
	// is disabled or hidden, `Tab` passes the whole group by, so the stop has to be elsewhere.
	function takesTab(tool: HTMLElement) {
		if (!isRadio(tool) || tool === focused) {
			return true;
		}
		const on = [...root.querySelectorAll("input")].find(
			(other) => inGroup(tool, other) && other.checked,
		);
		return !on || tools.includes(on);
	}

	function writeTabindexes() {
		const stop = current && !takesTab(current) ? (tools.find(takesTab) ?? current) : current;
		for (const [tool, tabindex] of own) {
			if (!tools.includes(tool)) {
				restore(tool, tabindex);
			}
		}
		for (const tool of tools) {
			if (!own.has(tool)) {
				own.set(tool, tool.getAttribute("tabindex"));
			}
			// While focus is elsewhere, every radio of the group has the stop, and the browser picks the
			// one that's on. While it's in the group, only the focused one has it, or `Tab` would go to
			// the one that's on, and not out.
			const isStop = tool === stop || (!focused && isRadio(stop) && inGroup(stop, tool));
			const value = isStop ? "0" : "-1";
			if (tool.getAttribute("tabindex") !== value) {
				tool.setAttribute("tabindex", value);
			}
		}
		// Drops only the records of what it just wrote, since refresh() has read the others.
		mutations.takeRecords();
	}

	function restore(tool: HTMLElement, tabindex: string | null) {
		if (tabindex === null) {
			tool.removeAttribute("tabindex");
		} else {
			tool.setAttribute("tabindex", tabindex);
		}
		own.delete(tool);
	}

	/** The tool after one that can't be used any more, or else the one before it. */
	function beside(gone: HTMLElement | undefined, before: Array<HTMLElement>) {
		if (!gone) {
			return undefined;
		}
		// Still in the page, so its place says which tool is next, one that just turned on included.
		if (root.contains(gone)) {
			const next = tools.find(
				(tool) => gone.compareDocumentPosition(tool) & Node.DOCUMENT_POSITION_FOLLOWING,
			);
			return next ?? tools.at(-1);
		}
		const at = before.indexOf(gone);
		return (
			before.slice(at + 1).find((tool) => tools.includes(tool)) ??
			before
				.slice(0, Math.max(at, 0))
				.reverse()
				.find((tool) => tools.includes(tool))
		);
	}

	// Takes in what changed in the page: tools that came, went, or can't be used any more.
	function settle(records: Array<MutationRecord>) {
		for (const { attributeName, target } of records) {
			if (attributeName === "tabindex" && own.has(target as HTMLElement)) {
				own.set(target as HTMLElement, (target as HTMLElement).getAttribute("tabindex"));
			}
		}

		const candidates = [...root.querySelectorAll<HTMLElement>(TOOL)].filter(
			(element) => !inLayer(root, element),
		);
		for (const element of candidates) {
			if (!watched.has(element)) {
				watched.add(element);
				sizes.observe(element);
			}
		}
		for (const element of watched) {
			if (!candidates.includes(element)) {
				watched.delete(element);
				sizes.unobserve(element);
			}
		}

		const before = tools;
		tools = candidates.filter(isTool);
		if (!current || !tools.includes(current)) {
			current = beside(current, before) ?? tools[0];
		}

		const lost = focused && !tools.includes(focused) ? focused : undefined;
		if (lost) {
			focused = undefined;
		}
		writeTabindexes();
		// Focus moves only when it had nowhere else to go, so the page can still move it first.
		const { activeElement, body } = root.ownerDocument;
		if (lost && (!activeElement || activeElement === body || activeElement === lost)) {
			stale = down;
			current?.focus();
		}
	}

	// Reads what's pending before it writes. Without that, a tool that turned itself off in its own
	// click is missed, and in Firefox focus falls to the page.
	function refresh() {
		settle(mutations.takeRecords());
	}

	/** Whether the key has been down since before the toolbar moved focus. It would press the next tool. */
	function isStale(event: KeyboardEvent) {
		const key = event.code || event.key;
		const pressed = event.type === "keydown" && !event.repeat;
		const ignored = key === stale && !pressed;
		if (key === stale && (pressed || event.type === "keyup")) {
			stale = undefined;
		}
		if (event.type === "keydown") {
			down = key;
		} else if (key === down) {
			down = undefined;
		}
		return ignored;
	}

	/** The tool a key moves to, or nothing when it isn't one of the toolbar's keys. */
	function destination(tool: HTMLElement, key: string) {
		const isColumn = root.dataset["orientation"] === "vertical";
		const isRtl = getComputedStyle(root).direction === "rtl";
		const steps = new Map([
			["ArrowDown", 1],
			["ArrowUp", -1],
			["ArrowRight", isRtl ? -1 : 1],
			["ArrowLeft", isRtl ? 1 : -1],
		]);
		if (key === "Home" || key === "End") {
			return tools.at(key === "Home" ? 0 : -1);
		}
		const step = steps.get(key);
		if (step === undefined) {
			return undefined;
		}
		const isAlong = (key === "ArrowDown" || key === "ArrowUp") === isColumn;
		// The other two arrows are the tool's own. In a radio group the browser would pick with them,
		// so they move inside the group instead.
		if (!isAlong && !isRadio(tool)) {
			return undefined;
		}
		const among = isAlong
			? tools
			: tools.filter((other) => inGroup(tool as HTMLInputElement, other));
		return among.at((among.indexOf(tool) + step) % among.length);
	}

	function onKeydown(event: KeyboardEvent) {
		if (isStale(event)) {
			take(event);
			return;
		}
		refresh();
		const tool = tools.find((one) => one === event.target);
		if (
			!tool ||
			event.ctrlKey ||
			event.altKey ||
			event.metaKey ||
			event.isComposing ||
			hasOpenList(tool)
		) {
			return;
		}
		if (isRadio(tool) && event.key === "Enter") {
			take(event);
			if (!tool.checked) {
				tool.click();
			}
			return;
		}
		const next = destination(tool, event.key);
		if (next) {
			take(event);
			next.focus();
		}
	}

	function leave() {
		focused = undefined;
		refresh();
	}

	function use(target: EventTarget | null) {
		const tool = tools.find((one) => one.contains(target as Node));
		current = tool ?? current;
		return tool;
	}

	// In the capture phase, so the toolbar hears a key before the tool does.
	root.addEventListener("keydown", onKeydown, { signal, capture: true });
	root.addEventListener(
		"keyup",
		(event) => {
			// `Space` presses a button as it's let go.
			if (isStale(event)) {
				take(event);
			}
		},
		{ signal, capture: true },
	);
	root.addEventListener(
		"focusin",
		(event) => {
			refresh();
			focused = use(event.target);
			writeTabindexes();
		},
		{ signal },
	);
	root.addEventListener(
		"focusout",
		(event) => {
			if (event.relatedTarget) {
				leave();
				return;
			}
			// Focus went to nothing: people pressed the page or another window, or the tool is gone.
			// One that's gone is settled first, and it hands focus on.
			const tool = event.target;
			setTimeout(() => {
				if (!signal.aborted && root.ownerDocument.activeElement !== tool) {
					refresh();
					if (focused === tool) {
						leave();
					}
				}
			});
		},
		{ signal },
	);
	// Safari doesn't focus a button that's clicked, and it's still the last tool used.
	root.addEventListener(
		"click",
		(event) => {
			use(event.target);
			refresh();
		},
		{ signal },
	);

	// `visibility`, or a rule in a stylesheet, can hide the stop with no event, no new size and no new
	// attribute, and `Tab` would then pass the bar by. So it looks again before the browser moves focus.
	root.ownerDocument.addEventListener(
		"keydown",
		(event) => {
			if (event.key === "Tab") {
				refresh();
			}
		},
		{ signal, capture: true },
	);

	mutations.observe(root, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ["aria-hidden", "disabled", "hidden", "href", "inert", "tabindex", "type"],
	});
	settle([]);
	// People can be on a tool before the script runs.
	focused = use(root.ownerDocument.activeElement);
	writeTabindexes();

	connected.set(root, () => {
		controller.abort();
		mutations.disconnect();
		sizes.disconnect();
		for (const [tool, tabindex] of own) {
			restore(tool, tabindex);
		}
	});
}

/** Takes the toolbar's keys away, and gives each tool its own `tabindex` back. */
export function disconnectToolbar(root: HTMLElement): void {
	connected.get(root)?.();
	connected.delete(root);
}
