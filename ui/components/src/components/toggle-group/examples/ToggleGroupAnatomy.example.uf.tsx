import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { icons } from "./content";

const options = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board" },
];

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`. An
// item is positioned, so the markers of its parts sit inside its `leading` slot and follow it. What's
// inside an item is marked on the one that's off, since the lines have the color of the other's fill. The
// focus ring is drawn on the first item as `useToggleGroupItemRecipe.ts` draws it on `:focus-visible`: 2px solid
// `@color.primary`, 2px outside the item. The control can't be seen, and the group has no border, so a
// dashed outline shows the edge of each.
/**
 * The parts of a large toggle group with one on.
 *
 * 1. **Group** — The `<div>` around the items, with `role="radiogroup"` and a name, or `role="group"` with `multiple`.
 * 2. **Item** — One choice, a `<label>` around its control, or a `<button>` with `aria-pressed` with `multiple`. The one that's on swaps its fill and its text.
 * 3. **Control** — The native `<input type="radio">`, which covers its item and can't be seen. There's none with `multiple`.
 * 4. **Leading** — Optional. An icon before the label, hidden from assistive technologies.
 * 5. **Label** — The text that names the item, on or off.
 * 6. **Focus ring** — Outside the item, so it never covers what's on.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupAnatomy() {
	const view = ref("list");
	return (
		<div
			inert
			class="_position:relative _display:flex _padding-y:[3.5rem] _padding-x:[2.5rem] _font-size:md"
		>
			<IToggleGroup
				label="View"
				size="lg"
				options={options}
				v-model:value={view.value}
				class="_outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[8px]"
			>
				{{
					leading: (scope) => (
						<>
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d={icons[scope.option.value]} />
							</svg>
							{scope.option.value === "list" ? (
								<>
									<span
										aria-hidden="true"
										class="_position:absolute _top:[-1px] _bottom:[-1px] _inset-inline-start:[-1px] _inset-inline-end:[-1px] _border-radius:md _outline-width:[2px] _outline-style:solid _outline-color:primary _outline-offset:[2px]"
									/>
									<span
										aria-hidden="true"
										data-anatomy="2"
										class="_position:absolute _top:[-2.5rem] _bottom:[100%] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											2
										</span>
										<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									</span>
									<span
										aria-hidden="true"
										data-anatomy="6"
										class="_position:absolute _bottom:[-2.5rem] _top:[calc(100%_-_-4px)] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
									>
										<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											6
										</span>
									</span>
								</>
							) : (
								<>
									<span
										aria-hidden="true"
										class="_position:absolute _top:[4px] _bottom:[4px] _inset-inline-start:[4px] _inset-inline-end:[4px] _outline-width:[1px] _outline-style:dashed _outline-color:text"
									/>
									<span
										aria-hidden="true"
										data-anatomy="4"
										class="_position:absolute _top:[-2.5rem] _bottom:[50%] _inset-inline-start:[1.5rem] _margin-bottom:[0.625rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											4
										</span>
										<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									</span>
									<span
										aria-hidden="true"
										data-anatomy="5"
										class="_position:absolute _top:[-2.5rem] _bottom:[50%] _inset-inline-end:[2rem] _margin-inline-end:[-0.625rem] _margin-bottom:[0.375rem] _display:flex _flex-direction:column _align-items:center"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											5
										</span>
										<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									</span>
									<span
										aria-hidden="true"
										data-anatomy="3"
										class="_position:absolute _bottom:[-2.5rem] _top:[calc(100%_-_4px)] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
									>
										<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											3
										</span>
									</span>
								</>
							)}
						</>
					),
				}}
			</IToggleGroup>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[50%] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
