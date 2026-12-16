// What a tooltip does in the page, with no framework in it: it finds its trigger, opens and closes,
// and keeps the trigger's description. `ITooltipBase` hands it the tooltip's element, and everything
// else is read from that element's attributes as it's needed, so a changed prop needs no call here.
import { startPosition } from "../../floating/position";
import type { Placement } from "../../floating/position";

/**
 * How long the pointer rests on a trigger before its tooltip opens, when there's no `data-delay`. It's
 * the `delay` prop's default, which has to be written out in `ITooltipBase`.
 */
const DEFAULT_DELAY = 500;
/** How long the next tooltip skips the delay for, after one closes. */
const SKIP_DELAY = 300;
/** How long a tooltip waits after the pointer leaves, so the pointer can move onto it. */
const GRACE = 150;
/** The gap to the trigger when the tooltip's CSS sets no margin. */
const DEFAULT_GAP = 8;

/** What can take focus, a disabled control included, since it's still the control. */
const FOCUSABLE =
	"a[href], area[href], button, input, select, textarea, summary, [tabindex], [contenteditable]";

interface Tooltip {
	element: HTMLElement;
	scope: Scope;
	/** The `id` the trigger is found by. */
	triggerId: string;
	trigger?: HTMLElement;
	/** The id this tooltip added to its trigger's `aria-describedby`. */
	described?: string;
	hovered: boolean;
	focused: boolean;
	/** Whether the trigger's own popup was open when last checked, and when it last closed. */
	popup: boolean;
	popupClosedAt: number;
	opening?: ReturnType<typeof setTimeout>;
	closing?: ReturnType<typeof setTimeout>;
	stopPosition?: () => void;
	/** Takes the listeners off the trigger. */
	release?: AbortController;
	/** Takes the listeners off the tooltip. */
	controller: AbortController;
}

/** The tooltips in one document or shadow root, which share its observer and its listeners. */
interface Scope {
	root: Document | ShadowRoot;
	tooltips: Set<Tooltip>;
	observer: MutationObserver;
	controller: AbortController;
}

const tooltips = new Map<HTMLElement, Tooltip>();
const scopes = new Map<Document | ShadowRoot, Scope>();
/** The one tooltip that's open. */
let open: Tooltip | undefined;
let lastClosedAt = Number.NEGATIVE_INFINITY;
/** Whether the last thing people did was a tap, whose focus opens nothing. */
let tapped = false;

/**
 * Connects the tooltip to the trigger with this `id`, now and whenever an element with it shows up.
 * Call it again when the `id` changes.
 */
export function connectTooltip(element: HTMLElement, triggerId: string): void {
	const connected = tooltips.get(element);
	if (connected) {
		connected.triggerId = triggerId;
		refresh(connected);
		return;
	}
	const controller = new AbortController();
	const tooltip: Tooltip = {
		element,
		scope: scopeOf(element),
		triggerId,
		hovered: false,
		focused: false,
		popup: false,
		popupClosedAt: Number.NEGATIVE_INFINITY,
		controller,
	};
	tooltips.set(element, tooltip);
	tooltip.scope.tooltips.add(tooltip);
	const { signal } = controller;
	// The pointer can move from the trigger onto the tooltip, and the tooltip stays open.
	element.addEventListener("pointerenter", (event) => enter(tooltip, event), { signal });
	element.addEventListener("pointerleave", (event) => leave(tooltip, event), { signal });
	// The top layer, above everything else. Set here, since Unframework takes no `popover` in a
	// template yet.
	element.setAttribute("popover", "manual");
	refresh(tooltip);
}

/** Closes the tooltip and lets go of everything it holds. */
export function disconnectTooltip(element: HTMLElement): void {
	const tooltip = tooltips.get(element);
	if (!tooltip) return;
	unbind(tooltip);
	tooltip.controller.abort();
	tooltips.delete(element);
	const { scope } = tooltip;
	scope.tooltips.delete(tooltip);
	if (scope.tooltips.size > 0) return;
	scope.observer.disconnect();
	scope.controller.abort();
	scopes.delete(scope.root);
}

/** What's wrong with the trigger's `id`, for a development build to warn about. */
export function triggerProblem(element: HTMLElement, triggerId: string): string | undefined {
	const matches = rootOf(element).querySelectorAll<HTMLElement>(`[id="${CSS.escape(triggerId)}"]`);
	// An Angular host and the control inside it can share an id, and both lead to one trigger.
	const { size } = new Set(Array.from(matches, focusable));
	if (size === 1) return undefined;
	return size === 0
		? `no element has the id "${triggerId}", so nothing opens it. Give the trigger that id.`
		: `${size} elements have the id "${triggerId}", so only the first one opens it. Give each trigger an id of its own.`;
}

function rootOf(element: HTMLElement): Document | ShadowRoot {
	const root = element.getRootNode();
	// A document and a shadow root both look ids up, and the top element of a detached tree doesn't.
	return "getElementById" in root ? (root as Document | ShadowRoot) : element.ownerDocument;
}

function scopeOf(element: HTMLElement): Scope {
	const root = rootOf(element);
	const existing = scopes.get(root);
	if (existing) return existing;
	const controller = new AbortController();
	const scope: Scope = {
		root,
		tooltips: new Set(),
		observer: new MutationObserver(() => scope.tooltips.forEach(refresh)),
		controller,
	};
	// A trigger can come, go or be replaced, a framework can rewrite its `aria-describedby`, and the
	// tooltip's own id and type can change.
	scope.observer.observe(root, {
		subtree: true,
		childList: true,
		attributeFilter: ["id", "role", "aria-describedby", "aria-expanded", "aria-haspopup"],
	});
	const options = { capture: true, passive: true, signal: controller.signal };
	const { ownerDocument } = element;
	ownerDocument.addEventListener("pointerdown", (event) => (tapped = isTouch(event)), options);
	ownerDocument.addEventListener("keydown", () => (tapped = false), options);
	scopes.set(root, scope);
	return scope;
}

/** The element itself when it takes focus, or the first one inside it that does, as in a host. */
function focusable(element: HTMLElement): HTMLElement {
	if (element.matches(FOCUSABLE)) return element;
	return element.querySelector<HTMLElement>(FOCUSABLE) ?? element;
}

/** Brings the tooltip up to date with the page. It changes nothing when nothing changed. */
function refresh(tooltip: Tooltip): void {
	const found = tooltip.scope.root.getElementById(tooltip.triggerId);
	const trigger = found ? focusable(found) : undefined;
	if (trigger !== tooltip.trigger) {
		unbind(tooltip);
		if (trigger) bind(tooltip, trigger);
	}
	describe(tooltip);
	if (checkPopup(tooltip)) hide(tooltip);
}

function bind(tooltip: Tooltip, trigger: HTMLElement): void {
	const release = new AbortController();
	const { signal } = release;
	tooltip.trigger = trigger;
	tooltip.release = release;
	trigger.addEventListener("pointerenter", (event) => enter(tooltip, event), { signal });
	trigger.addEventListener("pointerleave", (event) => leave(tooltip, event), { signal });
	trigger.addEventListener("focus", () => focus(tooltip), { signal });
	trigger.addEventListener("blur", () => blur(tooltip), { signal });
}

function unbind(tooltip: Tooltip): void {
	hide(tooltip);
	tooltip.release?.abort();
	if (tooltip.trigger) undescribe(tooltip, tooltip.trigger);
	tooltip.trigger = undefined;
	tooltip.hovered = false;
	tooltip.focused = false;
	tooltip.popup = false;
}

function descriptions(trigger: HTMLElement): Array<string> {
	return (trigger.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
}

/** Puts the tooltip's id in its trigger's `aria-describedby`, beside the ids already there. */
function describe(tooltip: Tooltip): void {
	const { element, trigger, described } = tooltip;
	if (!trigger) return;
	const id = element.getAttribute("role") === "tooltip" ? element.id : "";
	if (described && described !== id) undescribe(tooltip, trigger);
	if (!id || descriptions(trigger).includes(id)) return;
	trigger.setAttribute("aria-describedby", [...descriptions(trigger), id].join(" "));
	tooltip.described = id;
}

/** Takes only the id this tooltip added, and leaves one the trigger came with. */
function undescribe(tooltip: Tooltip, trigger: HTMLElement): void {
	const ids = descriptions(trigger).filter((id) => id !== tooltip.described);
	if (tooltip.described && ids.length > 0) trigger.setAttribute("aria-describedby", ids.join(" "));
	else if (tooltip.described) trigger.removeAttribute("aria-describedby");
	tooltip.described = undefined;
}

/**
 * Whether the trigger's menu, or other popup, is open. The tooltip yields to it: it would cover the
 * popup, and take the first `Escape` that's meant to close it.
 */
function checkPopup(tooltip: Tooltip): boolean {
	const { trigger } = tooltip;
	const popup = trigger?.getAttribute("aria-haspopup") ?? "false";
	const expanded = popup !== "false" && trigger?.getAttribute("aria-expanded") === "true";
	if (tooltip.popup && !expanded) tooltip.popupClosedAt = performance.now();
	tooltip.popup = expanded;
	return expanded;
}

function isTouch(event: PointerEvent): boolean {
	return event.pointerType === "touch";
}

function enter(tooltip: Tooltip, event: PointerEvent): void {
	// Touch screens have no hover, and nothing would close it.
	if (isTouch(event)) return;
	tooltip.hovered = true;
	clearTimeout(tooltip.closing);
	if (tooltip === open) return;
	if (open || performance.now() - lastClosedAt < SKIP_DELAY) {
		show(tooltip);
		return;
	}
	clearTimeout(tooltip.opening);
	const delay = tooltip.element.getAttribute("data-delay");
	tooltip.opening = setTimeout(() => show(tooltip), delay ? Number(delay) : DEFAULT_DELAY);
}

function leave(tooltip: Tooltip, event: PointerEvent): void {
	if (isTouch(event)) return;
	tooltip.hovered = false;
	clearTimeout(tooltip.opening);
	clearTimeout(tooltip.closing);
	tooltip.closing = setTimeout(() => {
		if (!tooltip.focused) hide(tooltip);
	}, GRACE);
}

function focus(tooltip: Tooltip): void {
	tooltip.focused = true;
	// A popup gives its focus back as it closes, before or just after the trigger says it's closed.
	const returned = checkPopup(tooltip) || performance.now() - tooltip.popupClosedAt < GRACE;
	if (!tapped && !returned) show(tooltip);
}

function blur(tooltip: Tooltip): void {
	tooltip.focused = false;
	if (!tooltip.hovered) hide(tooltip);
}

function show(tooltip: Tooltip): void {
	clearTimeout(tooltip.opening);
	clearTimeout(tooltip.closing);
	const { element, trigger } = tooltip;
	if (tooltip === open || !trigger || checkPopup(tooltip)) return;
	if (open) hide(open);
	open = tooltip;
	// Read while it's closed: once a popover is open, `auto` computes to the margin the browser uses.
	// It's read without the margin `startPosition` cleared the last time.
	element.style.margin = "";
	const margin = Number.parseFloat(getComputedStyle(element).marginTop);
	const gap = Number.isNaN(margin) ? DEFAULT_GAP : margin;
	element.showPopover();
	// The margin is on every side, so it keeps the tooltip off the viewport's edge too.
	tooltip.stopPosition = startPosition(trigger, element, {
		placement: element.getAttribute("data-placement") as Placement,
		offset: gap,
		padding: gap,
		arrow: element.querySelector<HTMLElement>('[data-slot="arrow"]'),
	});
	// In the capture phase, so it runs before a dialog's own `Escape` handler.
	element.ownerDocument.addEventListener("keydown", onKeydown, true);
}

function hide(tooltip: Tooltip): void {
	clearTimeout(tooltip.opening);
	clearTimeout(tooltip.closing);
	if (tooltip !== open) return;
	open = undefined;
	lastClosedAt = performance.now();
	const { element } = tooltip;
	tooltip.stopPosition?.();
	element.ownerDocument.removeEventListener("keydown", onKeydown, true);
	// The browser closes a popover that leaves the page, and refuses to close it again.
	if (element.matches(":popover-open")) element.hidePopover();
}

function onKeydown(event: KeyboardEvent): void {
	if (event.key !== "Escape" || !open) return;
	// `Escape` closes the tooltip and goes no further, so a dialog or popover around it stays open.
	// It's only listened for while a tooltip is open, so otherwise it's theirs.
	event.stopPropagation();
	event.preventDefault();
	hide(open);
}
