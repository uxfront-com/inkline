import {
	arrow,
	autoUpdate,
	computePosition,
	detectOverflow,
	flip,
	offset,
	shift,
	size,
} from "@floating-ui/dom";
import type { Alignment, Middleware } from "@floating-ui/dom";

/** The side of its reference an overlay opens on, in the reference's own direction. */
export type Placement = "top" | "bottom" | "start" | "end";
/** The side it's really on, once the direction and any flip are settled. */
export type Side = "top" | "bottom" | "left" | "right";

/** A place to put an overlay beside that isn't an element's own box, like the point people pressed. */
export interface PointReference {
	/** The element the place is on. It gives the direction, and the overlay follows it as it scrolls. */
	contextElement: Element;
	/** Where the place is now, in the viewport. A point has no width and no height. */
	getBoundingClientRect: () => DOMRect;
}

export interface PositionOptions {
	placement: Placement;
	/** The gap between the reference and the floating element, in pixels. 0 by default. */
	offset?: number;
	/** The space kept between the floating element and the viewport's edge, in pixels. 0 by default. */
	padding?: number;
	/** The element that points at the reference, positioned inside the floating one. */
	arrow?: HTMLElement | null;
	/**
	 * Also keeps the floating element no taller than the room on its side, for one whose content
	 * scrolls. When no side fits it, it takes the one with more room, above or below. Off by default.
	 */
	fitHeight?: boolean;
	/**
	 * Lines it up with an edge of its reference, where it's centered by default: `start` is the
	 * reference's start edge on `top` and `bottom`, in its own direction, and its top on `start` and
	 * `end`. It keeps that edge after a flip.
	 */
	align?: "start";
	/**
	 * Keeps the floating element at least as wide as its reference, like a Select's panel under its
	 * field, and never wider than the viewport allows. Off by default.
	 */
	matchWidth?: boolean;
	/**
	 * Lets it cover its reference, for a menu at the point people pressed. It flips its corner over
	 * the point, on either axis, where only that side has room, and slides back into view on both axes
	 * where neither has. Off by default, and not for use with `fitHeight`.
	 */
	cover?: boolean;
}

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

/** Logical to physical: `start` and `end` are mirrored in RTL. */
export function physicalSide(placement: Placement, direction: string): Side {
	if (placement === "top" || placement === "bottom") {
		return placement;
	}
	return (placement === "start") === (direction === "rtl") ? "right" : "left";
}

/**
 * Floating UI's `flip` for an element that can shrink. It takes the side that was asked for, or else
 * the opposite one, or else below or above. When none of them fits it, `flip` would take the side it
 * sticks out of the least, which may have no room at all, and this takes the one above or below with
 * more room.
 */
function fitSide(
	asked: Side,
	alignment: Alignment | undefined,
	gap: number,
	padding: number,
): Middleware {
	return {
		name: "fitSide",
		async fn(state) {
			const { placement, rects } = state;
			// How far the reference is past each edge, so its negative is the room on that side. It's
			// measured in the box the floating element is kept in, and not in the reference's own.
			const past = await detectOverflow(state, {
				elementContext: "reference",
				altBoundary: true,
				padding,
			});
			const room = (side: Side) => -past[side] - gap;
			const fits = (side: Side) =>
				room(side) >=
				(side === "left" || side === "right" ? rects.floating.width : rects.floating.height);
			const sides: Array<Side> = [asked, OPPOSITE[asked], "bottom", "top"];
			const roomier = room("top") > room("bottom") ? "top" : "bottom";
			const side = sides.find(fits) ?? roomier;
			const next = alignment ? (`${side}-${alignment}` as const) : side;
			return next === placement ? {} : { reset: { placement: next } };
		},
	};
}

/** The smaller of a limit its CSS sets and the room it has. */
const narrower = (limit: string, room: string) =>
	limit === "none" ? room : `min(${limit}, ${room})`;

/** Runs `change`, then puts back what people had scrolled to inside `element`. */
async function keepScroll(element: HTMLElement, change: () => Promise<void>): Promise<void> {
	const scrolled = Array.from(
		element.querySelectorAll("*"),
		(part) => [part, part.scrollTop] as const,
	);
	await change();
	for (const [part, top] of scrolled) {
		if (top > 0) {
			part.scrollTop = top;
		}
	}
}

/**
 * Places `floating` beside `reference`, an element or a point on one, and keeps it there as the page
 * scrolls, resizes or shifts. It flips to the opposite side when its own has no room, or to another
 * one when neither has, and slides along that side to stay inside the viewport. It's never wider than
 * the viewport either, and with `fitHeight` never taller than the room it has.
 *
 * Call it once `floating` is shown, since a hidden element has no size, and `floating` has to be
 * `position: fixed`, as an element with `popover` is. It writes `left`, `top` and `data-side`, the
 * side it's on, and clears the margin and the insets that would move it from there. It writes the
 * arrow's offset along the edge it sits on as `left` or `top`, and your CSS puts the arrow on the
 * edge that `data-side` names.
 *
 * Returns the function that stops it. Where it put the element stays, so a closing one doesn't jump.
 */
export function startPosition(
	reference: Element | PointReference,
	floating: HTMLElement,
	{
		placement,
		offset: gap = 0,
		padding = 0,
		arrow: pointer,
		fitHeight = false,
		align,
		matchWidth = false,
		cover = false,
	}: PositionOptions,
): () => void {
	const context = "contextElement" in reference ? reference.contextElement : reference;
	const direction = getComputedStyle(context).direction;
	const side = physicalSide(placement, direction);
	// Floating UI reads `start` in the floating element's direction, and the reference's is the one
	// that counts.
	const alignment: Alignment | undefined =
		align &&
		((direction === "rtl") === (getComputedStyle(floating).direction === "rtl") ? "start" : "end");
	// The arrow stops where the rounded corners start.
	const corner = Number.parseFloat(getComputedStyle(floating).borderTopLeftRadius) || 0;
	let stopped = false;

	// `right: 0`, which the browser gives a popover, would win over `left` in RTL.
	Object.assign(floating.style, { margin: "0", right: "auto", bottom: "auto" });

	// Never wider than the viewport, where no side has room for it. The narrower of this and the limit
	// its own CSS sets wins.
	const ownMaxWidth = floating.style.maxWidth;
	const ownMaxHeight = floating.style.maxHeight;
	const ownMinWidth = floating.style.minWidth;
	let heightLimit = "none";
	floating.style.maxWidth = narrower(
		getComputedStyle(floating).maxWidth,
		`calc(100% - ${padding * 2}px)`,
	);

	const fit = size({
		padding,
		apply({ availableHeight }) {
			if (stopped) {
				return;
			}
			const room = Math.max(0, Math.floor(availableHeight));
			floating.style.maxHeight = narrower(heightLimit, `${room}px`);
		},
	});

	async function update() {
		if (stopped) {
			return;
		}
		if (!fitHeight) {
			await place();
			return;
		}
		await keepScroll(floating, async () => {
			// Measured at its own height first, so it grows back once there's room again.
			floating.style.maxHeight = ownMaxHeight;
			// Read each time, since a limit in `dvh` changes with the viewport.
			heightLimit = getComputedStyle(floating).maxHeight;
			await place();
		});
	}

	async function place() {
		if (matchWidth) {
			// Measured each time, since the reference can grow. The viewport's limit wins over it.
			const { width } = reference.getBoundingClientRect();
			floating.style.minWidth = narrower(`${width}px`, `calc(100% - ${padding * 2}px)`);
		}
		const { x, y, placement, middlewareData } = await computePosition(reference, floating, {
			placement: alignment ? `${side}-${alignment}` : side,
			strategy: "fixed",
			middleware: [
				offset(gap),
				// `shift` deals with the other axis, where the opposite side has no more room. When
				// neither of the two sides has room, like `start` on a phone, it goes above or below.
				fitHeight
					? fitSide(side, alignment, gap, padding)
					: flip(
							cover
								? { padding }
								: {
										padding,
										crossAxis: false,
										fallbackAxisSideDirection: "start",
										flipAlignment: false,
									},
						),
				shift({ padding, crossAxis: cover }),
				fitHeight && fit,
				pointer && arrow({ element: pointer, padding: corner }),
			],
		});
		if (stopped) {
			return;
		}
		floating.style.left = `${x}px`;
		floating.style.top = `${y}px`;
		// The side it ended on, after any flip, with the alignment after its dash left out.
		floating.setAttribute("data-side", placement.replace(/-.*/, ""));
		if (pointer) {
			const at = middlewareData.arrow;
			pointer.style.left = at?.x === undefined ? "" : `${at.x}px`;
			pointer.style.top = at?.y === undefined ? "" : `${at.y}px`;
		}
	}

	// One at a time, since each one measures what the last one changed.
	let updates = Promise.resolve();
	const request = () => {
		updates = updates.then(update);
	};
	const stopUpdates = autoUpdate(reference, floating, request, { elementResize: !fitHeight });
	// An update that sets the height resizes what's observed. Done in the observer's own callback, the
	// browser reports a loop as an error on the page, so it waits for the next frame.
	let frame = 0;
	const resized = fitHeight
		? new ResizeObserver(() => {
				cancelAnimationFrame(frame);
				frame = requestAnimationFrame(request);
			})
		: undefined;
	resized?.observe(context);
	resized?.observe(floating);
	return () => {
		stopped = true;
		stopUpdates();
		resized?.disconnect();
		cancelAnimationFrame(frame);
		floating.style.maxWidth = ownMaxWidth;
		floating.style.maxHeight = ownMaxHeight;
		floating.style.minWidth = ownMinWidth;
	};
}
