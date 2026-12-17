import { onMounted, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITooltip from "../styled/ITooltip.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The tooltip is open for real: the stage sends its trigger the event a mouse would,
// which takes no focus from the page around an embed. The Tooltip listens once it's set its element's
// `popover`, which on some targets is after this example mounts.
//
// An open tooltip is in the top layer, over every marker, so each dot and line stays outside its box.
// The stage's font size is the tooltip's, so the box is `1.5em + 1rem + 2px` tall: a line of text, its
// padding and its border. It sits 8px above the button. The stage leaves `3rem` over it, for the
// second marker, so it doesn't flip. A bracket value can't hold a `+`, so a sum is written as a
// difference, and subtracting a negative length adds it.
//
// The arrow's line has the gap to itself. The offset's bracket is 10px tall, the gap and the 1px border
// on each side of it, so it carries the two edges it measures out to its dot. It's drawn behind the
// button, in the stage's own `z-index`, and shows only past the boxes.
/**
 * The parts of a large tooltip that's open above its button.
 *
 * 1. **Trigger** — The element the tooltip is about, like a Button. It's yours, it takes focus and it keeps its own name.
 * 2. **Tooltip** — A `<span>` that holds the text, on a filled box with rounded corners, in the top layer while it's open.
 * 3. **Offset** — The gap between the trigger and the tooltip. The pointer can cross it without closing the tooltip.
 * 4. **Arrow** — On by default. A small point on the edge that faces the trigger, in the tooltip's fill, hidden from assistive technologies.
 *
 * @requires interactivity
 * @category Components/Overlays/Tooltip
 */
export default function TooltipAnatomy() {
	const stage = useTemplateRef<HTMLDivElement>();

	onMounted(() => {
		const trigger = stage.value?.querySelector("button");
		const tooltip = stage.value?.querySelector(".tooltip");
		if (!trigger || !tooltip) return;
		const open = () => {
			trigger.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
		};
		if (tooltip.hasAttribute("popover")) {
			open();
			return;
		}
		const observer = new MutationObserver(() => {
			observer.disconnect();
			open();
		});
		observer.observe(tooltip, { attributeFilter: ["popover"] });
	});

	return (
		<div
			ref={stage}
			inert
			class="_position:relative _z-index:[0] _display:flex _justify-content:center _width:[18rem] _padding-top:[calc(1.5em_-_(-10px_-_4rem))] _padding-bottom:[3rem] _font-size:md"
		>
			<IButton
				id="anatomy"
				ariaDescribedby="anatomy-tooltip"
				size="lg"
				variant="outline"
				label="Archive"
			/>
			<ITooltip trigger="anatomy" size="lg" delay={0} label="Stays in search" />
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _bottom:[0.5rem] _left:[50%] _margin-left:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-left-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _left:[50%] _margin-left:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-left-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _z-index:[-1] _top:[calc(1.5em_-_(-6px_-_4rem))] _margin-top:[-0.625rem] _right:[0.5rem] _left:[calc(50%_-_-2rem)] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[10px] _border-width:[1px] _border-left-width:[0] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[calc(1.5em_-_(-6px_-_4rem))] _margin-top:[-0.625rem] _left:[0.5rem] _right:[calc(50%_-_-2px)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
