import { arrow, autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom";

/** The side of its reference an overlay opens on, in the reference's own direction. */
export type Placement = "top" | "bottom" | "start" | "end";
/** The side it's really on, once the direction and any flip are settled. */
export type Side = "top" | "bottom" | "left" | "right";

export interface PositionOptions {
	placement: Placement;
	/** The gap between the reference and the floating element, in pixels. 0 by default. */
	offset?: number;
	/** The space kept between the floating element and the viewport's edge, in pixels. 0 by default. */
	padding?: number;
	/** The element that points at the reference, positioned inside the floating one. */
	arrow?: HTMLElement | null;
}

/** Logical to physical: `start` and `end` are mirrored in RTL. */
export function physicalSide(placement: Placement, direction: string): Side {
	if (placement === "top" || placement === "bottom") {
		return placement;
	}
	return (placement === "start") === (direction === "rtl") ? "right" : "left";
}

/**
 * Places `floating` beside `reference` and keeps it there as the page scrolls, resizes or shifts. It
 * flips to the opposite side when its own has no room, or to another one when neither has, and slides
 * along that side to stay inside the viewport. It's never wider than the viewport either.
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
	reference: Element,
	floating: HTMLElement,
	{ placement, offset: gap = 0, padding = 0, arrow: pointer }: PositionOptions,
): () => void {
	const side = physicalSide(placement, getComputedStyle(reference).direction);
	// The arrow stops where the rounded corners start.
	const corner = Number.parseFloat(getComputedStyle(floating).borderTopLeftRadius) || 0;
	let stopped = false;

	// `right: 0`, which the browser gives a popover, would win over `left` in RTL.
	Object.assign(floating.style, { margin: "0", right: "auto", bottom: "auto" });

	// Never wider than the viewport, where no side has room for it. The narrower of this and the limit
	// its own CSS sets wins.
	const ownMaxWidth = floating.style.maxWidth;
	const limit = getComputedStyle(floating).maxWidth;
	const room = `calc(100% - ${padding * 2}px)`;
	floating.style.maxWidth = limit === "none" ? room : `min(${limit}, ${room})`;

	async function update() {
		const { x, y, placement, middlewareData } = await computePosition(reference, floating, {
			placement: side,
			strategy: "fixed",
			middleware: [
				offset(gap),
				// `shift` deals with the other axis, where the opposite side has no more room. When
				// neither of the two sides has room, like `start` on a phone, it goes above or below.
				flip({ padding, crossAxis: false, fallbackAxisSideDirection: "start" }),
				shift({ padding }),
				pointer && arrow({ element: pointer, padding: corner }),
			],
		});
		if (stopped) {
			return;
		}
		floating.style.left = `${x}px`;
		floating.style.top = `${y}px`;
		floating.setAttribute("data-side", placement);
		if (pointer) {
			const at = middlewareData.arrow;
			pointer.style.left = at?.x === undefined ? "" : `${at.x}px`;
			pointer.style.top = at?.y === undefined ? "" : `${at.y}px`;
		}
	}

	const stopUpdates = autoUpdate(reference, floating, () => void update());
	return () => {
		stopped = true;
		stopUpdates();
		floating.style.maxWidth = ownMaxWidth;
	};
}
