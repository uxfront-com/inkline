import {
	paginationEllipsisRecipe,
	paginationItemRecipe,
	paginationRecipe,
} from "virtual:styleframe";

import "virtual:styleframe.css";
import IPaginationBase from "../headless/IPaginationBase.uf.tsx";
import IPaginationButtonBase from "../headless/IPaginationButtonBase.uf.tsx";

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`. The row
// wraps on a phone, where a marker placed over it would point at another item. So the row is drawn from
// its parts, as `IPagination` draws it, with each item's marker under it, and
// room for one under the items that have none. The container and the list have
// no border, so a dashed outline shows the edge of each.
/**
 * The parts of a small pagination on page 2 of 10.
 *
 * 1. **Container** — A `<nav>` with a name, so screen reader users can jump to it.
 * 2. **List** — A `<ul>` around every control. It wraps when it runs out of room.
 * 3. **Previous** — An arrow and a word, for the page before this one.
 * 4. **Page** — A page's number, as a link or as a button.
 * 5. **Current page** — The page people are on, with its colors swapped.
 * 6. **Ellipsis** — Stands for the pages that are left out. It isn't a control.
 * 7. **Next** — A word and an arrow, for the page after this one.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationAnatomy() {
	return (
		<div
			inert
			class="_position:relative _padding-top:[3.5rem] _padding-bottom:[1.25rem] _padding-x:[1.25rem] _font-size:sm"
		>
			<IPaginationBase pages={10} class={paginationRecipe({ size: "sm" })}>
				<>
					<li data-slot="item">
						<div class="_display:flex _flex-direction:column _align-items:center">
							<IPaginationButtonBase
								class={paginationItemRecipe({ size: "sm" })}
								kind="previous"
								page={1}
								label="Previous"
							/>
							<span
								aria-hidden="true"
								data-anatomy="3"
								class="_display:flex _flex-direction:column _align-items:center"
							>
								<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									3
								</span>
							</span>
						</div>
					</li>
					<li data-slot="item">
						<div class="_display:flex _flex-direction:column _align-items:center">
							<IPaginationButtonBase
								class={paginationItemRecipe({ size: "sm" })}
								kind="page"
								page={1}
								label="1"
								ariaLabel="Page 1"
							/>
							<span
								aria-hidden="true"
								data-anatomy="4"
								class="_display:flex _flex-direction:column _align-items:center"
							>
								<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									4
								</span>
							</span>
						</div>
					</li>
					<li data-slot="item">
						<div class="_display:flex _flex-direction:column _align-items:center">
							<IPaginationButtonBase
								class={paginationItemRecipe({ size: "sm", active: "true" })}
								kind="page"
								page={2}
								label="2"
								ariaLabel="Page 2"
								current={true}
							/>
							<span
								aria-hidden="true"
								data-anatomy="5"
								class="_display:flex _flex-direction:column _align-items:center"
							>
								<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									5
								</span>
							</span>
						</div>
					</li>
					<li data-slot="item">
						<div class="_display:flex _flex-direction:column _align-items:center">
							<IPaginationButtonBase
								class={paginationItemRecipe({ size: "sm" })}
								kind="page"
								page={3}
								label="3"
								ariaLabel="Page 3"
							/>
							<span aria-hidden="true" class="_height:[2rem]" />
						</div>
					</li>
					<li data-slot="item" aria-hidden="true">
						<div class="_display:flex _flex-direction:column _align-items:center">
							<span data-slot="ellipsis" class={paginationEllipsisRecipe({ size: "sm" })}>
								…
							</span>
							<span
								aria-hidden="true"
								data-anatomy="6"
								class="_display:flex _flex-direction:column _align-items:center"
							>
								<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									6
								</span>
							</span>
						</div>
					</li>
					<li data-slot="item">
						<div class="_display:flex _flex-direction:column _align-items:center">
							<IPaginationButtonBase
								class={paginationItemRecipe({ size: "sm" })}
								kind="page"
								page={10}
								label="10"
								ariaLabel="Page 10"
							/>
							<span aria-hidden="true" class="_height:[2rem]" />
						</div>
					</li>
					<li data-slot="item">
						<div class="_display:flex _flex-direction:column _align-items:center">
							<IPaginationButtonBase
								class={paginationItemRecipe({ size: "sm" })}
								kind="next"
								page={3}
								label="Next"
							/>
							<span
								aria-hidden="true"
								data-anatomy="7"
								class="_display:flex _flex-direction:column _align-items:center"
							>
								<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									7
								</span>
							</span>
						</div>
					</li>
				</>
			</IPaginationBase>
			<span
				aria-hidden="true"
				class="_position:absolute _top:[2.75rem] _bottom:[0.5rem] _inset-inline-start:[0.5rem] _inset-inline-end:[0.5rem] _outline-width:[1px] _outline-style:dashed _outline-color:text"
			/>
			<span
				aria-hidden="true"
				class="_position:absolute _top:[3.25rem] _bottom:[1rem] _inset-inline-start:[1rem] _inset-inline-end:[1rem] _outline-width:[1px] _outline-style:dashed _outline-color:text"
			/>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0.5rem] _height:[2.25rem] _inset-inline-start:[2.5rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _height:[2.75rem] _inset-inline-start:[5rem] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
