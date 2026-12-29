import { nextTick, onMounted, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISplitter from "../styled/ISplitter.uf.tsx";

import "./SplitterAnatomy.css";

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`.
//
// Nothing in an `inert` stage can take focus, so the focus ring is drawn as `useSplitterRecipe.ts` draws it
// on `:focus-visible`: 2px solid `@color.focus`, 2px inside the grip's edge. A dashed outline, 8px out, shows
// the root, which has no edge of its own.
//
// It's a vertical one, since a side by side one has no handle to point at on a phone. The markers are measured
// from its height, 16rem, with the handle in the middle: a grip of 3rem by 2.75rem, and then the two buttons,
// 2.75rem each, one over the other.
/**
 * The parts of a vertical Splitter, after a press on its handle.
 *
 * 1. **Root** — Holds every part, and takes your class and attributes. It draws nothing. The `panels` in it share the room.
 * 2. **Start panel** — The first panel, from the `start` slot, on top here. The size people hear is this one's share.
 * 3. **Handle** — What people move. It has its own room between the panels, with a thin line in it. The `control` over it is a native range input that nobody sees, and it takes focus.
 * 4. **Grip** — The bar that shows the line can be dragged. The area to press is larger than what's drawn.
 * 5. **Focus ring** — Inside the edge of the area to press, so nothing cuts it off beside a folded panel.
 * 6. **Decrease button** — Makes the start panel one step smaller. It shows after a press on the handle. When it can't go further it has `aria-disabled` and a dashed edge.
 * 7. **Increase button** — Makes the start panel one step bigger.
 * 8. **End panel** — The second panel, from the `end` slot. It gets the room that's left.
 *
 * @requires interactivity
 * @category Components/Layout/Splitter
 */
export default function SplitterAnatomy() {
	const stage = useTemplateRef<HTMLDivElement>();
	// The two buttons show after a press. A click with no pointer is one, as from a screen reader.
	onMounted(async () => {
		await nextTick();
		stage.value?.querySelector<HTMLElement>('[data-slot="handle"]')?.click();
	});
	return (
		<div
			inert
			class="_box-sizing:[border-box] _width:[27rem] _max-width:[100%] _padding:[2.5rem] _font-size:sm"
		>
			<div ref={stage} class="_position:relative">
				<ISplitter
					class="splitter-anatomy _height:[16rem]"
					label="Editor height"
					orientation="vertical"
				>
					{{
						start: () => (
							<p class="_margin:[0] _padding-top:[1.75rem] _padding-inline-start:[1.25rem]">
								Editor
							</p>
						),
						end: () => (
							<p class="_margin:[0] _padding-top:[4.375rem] _padding-inline-start:[1.25rem]">
								Test results
							</p>
						),
					}}
				</ISplitter>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[-0.5rem] _bottom:[-0.5rem] _inset-inline-start:[-0.5rem] _inset-inline-end:[-0.5rem] _outline-width:[1px] _outline-style:dashed _outline-color:text"
				/>
				<span
					aria-hidden="true"
					class="_position:absolute _top:[6.625rem] _inset-inline-start:[50%] _margin-inline-start:[-1.5rem] _width:[3rem] _height:[2.75rem] _border-radius:sm _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[-2px]"
				/>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[-2.25rem] _inset-inline-start:[25%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0] _height:[0.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[2.5rem] _margin-top:[-0.625rem] _inset-inline-start:[-2.25rem] _width:[3rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[8rem] _margin-top:[-0.625rem] _inset-inline-start:[-2.25rem] _width:[3rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[3.75rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_width:[0] _height:[2.875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[9.375rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[2rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[6.625rem] _margin-top:[-0.625rem] _inset-inline-end:[-2.25rem] _width:[calc(50%_-_2rem)] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[9.375rem] _margin-top:[-0.625rem] _inset-inline-end:[-2.25rem] _width:[calc(50%_-_2rem)] _display:flex _align-items:center"
				>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="8"
					class="_position:absolute _top:[13.5rem] _margin-top:[-0.625rem] _inset-inline-start:[-2.25rem] _width:[3rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						8
					</span>
					<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
