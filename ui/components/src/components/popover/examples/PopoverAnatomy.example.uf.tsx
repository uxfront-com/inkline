import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICheckbox from "../../checkbox/styled/ICheckbox.uf.tsx";
import IPopover from "../styled/IPopover.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The popover is open for real. It's `manual`, so a press on the page doesn't close it,
// and focus stays where it is, since nothing in an `inert` stage can take it.
//
// An open popover is in the top layer, over every marker, so each dot and line stays outside its box,
// which is 15rem wide. The dots sit at the stage's two edges, where they fit on a 320px screen too. The
// arrow's line comes in through the 8px gap between the button and the panel.
/**
 * The parts of a large popover that's open below its button.
 *
 * 1. **Trigger** — A Button that opens it with `popovertarget`. It's yours, and it looks pressed while the popover is open.
 * 2. **Panel** — A `<div role="dialog">` in the top layer, on a filled box with rounded corners, a border and a shadow. A header lays out its title and its close button.
 * 3. **Title** — The text that names the popover for screen readers too. It wraps rather than getting cut off.
 * 4. **Close button** — An icon-only Button named "Close", always at the end of the title's line.
 * 5. **Body** — Your content, like a few options or a short form. It scrolls when the screen has no room for it all.
 * 6. **Arrow** — On by default. A small point on the edge that faces the trigger, in the panel's fill, hidden from assistive technologies.
 *
 * @requires interactivity
 * @category Components/Overlays/Popover
 */
export default function PopoverAnatomy() {
	const open = ref(true);
	const openOnly = ref(true);

	return (
		<div
			inert
			class="_position:relative _display:flex _justify-content:center _align-items:[flex-start] _box-sizing:[border-box] _width:full _max-width:[22rem] _height:[18.5rem] _margin-inline:[auto] _padding-top:[2.5rem] _font-size:md"
		>
			<IButton
				popovertarget="anatomy"
				ariaHaspopup="dialog"
				size="lg"
				variant="outline"
				label="Filters"
			/>
			<IPopover id="anatomy" popover="manual" title="Filters" size="lg" v-model:open={open.value}>
				<ICheckbox v-model:checked={openOnly.value} label="Open issues only" />
				<ICheckbox label="Assigned to me" />
			</IPopover>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0.25rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[15.75rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[7.9375rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-7.5rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[7.9375rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-7.5rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _top:[12.75rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-7.5rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _top:[5.6875rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-4px)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
