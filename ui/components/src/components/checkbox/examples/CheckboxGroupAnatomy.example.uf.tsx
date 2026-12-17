import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The stage's font size is the group's, so a line of its text is `1.5em` tall. The
// select-all box starts `24px` below the legend's line, and the options `20px` below the box's, so
// the options start `3em + 44px` below the group's top and run to its bottom. The options sit in
// from the select-all box by its 20px box and 10px gap, and each box's indicator fills the 18px
// inside its border, so the low point of the last option's check is 2px left of the box's center and
// 6px above the box's bottom. The check doesn't mirror in RTL, so its marker sits under the box by a
// logical side, and moves to the low point with a physical margin on each side. A bracket value can't hold a `+`, so an offset added to the stage's
// padding goes in a margin. Every option starts checked, not some: the mixed state is a DOM property
// only client code sets, so Astro can't show it.
/**
 * The parts of a large checkbox group with a select-all box, and every option checked. Each box is
 * a Checkbox, with the Checkbox's own parts.
 *
 * 1. **Group** — The `<fieldset>` that holds the boxes, named by its legend.
 * 2. **Legend** — The question the options answer, from `legend` or the default slot.
 * 3. **Select all** — A box, shown when `selectAll` is set, that's checked when every option is, mixed when some are, and checks or clears them all.
 * 4. **Options** — A box for each of `options`, which share `name`, `size` and `color`.
 * 5. **Indicator** — The check or the dash each box shows over its fill, hidden from assistive technologies: the select-all box shows the dash while only some options are checked.
 *
 * @title Anatomy
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupAnatomy() {
	const emails = ref(["news", "tips"]);
	return (
		<div
			inert
			class="_position:relative _display:flex _padding-y:[3rem] _padding-x:[2.5rem] _font-size:md"
		>
			<ICheckboxGroup
				size="lg"
				name="anatomy-emails"
				legend="Which emails?"
				selectAll="All emails"
				class="_width:[13rem]"
				options={[
					{ value: "news", label: "Product news" },
					{ value: "tips", label: "Tips and guides" },
				]}
				v-model:value={emails.value}
			/>
			{/* The root's box, which draws no border of its own. */}
			<span
				aria-hidden="true"
				class="_position:absolute _top:[3rem] _inset-inline-end:[2.5rem] _bottom:[3rem] _inset-inline-start:[2.5rem] _border-radius:md _outline-width:[1px] _outline-style:dashed _outline-color:text-weak _outline-offset:[8px]"
			/>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0] _height:[calc(1.25rem_-_8px)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.75em] _margin-top:[2.375rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[2.25em] _margin-top:[3.875rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[3em] _bottom:[3rem] _inset-inline-start:[0.25rem] _margin-top:[5.75rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[1.9375rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_align-self:stretch _width:[0.375rem] _border-width:[1px] _border-inline-end-width:[0] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[4.375rem] _margin-left:[-0.125rem] _margin-right:[0.125rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[calc(1.25rem_-_(4px_-_0.75em))] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
			</span>
		</div>
	);
}
