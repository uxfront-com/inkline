import "virtual:styleframe.css";
import "./BreadcrumbAnatomy.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

// Short names, so the whole trail fits on one line on a phone.
const items = [
	{ label: "Home", href: "#home" },
	{ label: "Audio", href: "#audio" },
	{ label: "Radios", href: "#radios" },
	{ label: "Solo", href: "#solo" },
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The trail stays on one line, so its parts keep their places. Markers 3, 5 and 6 sit in
// a row above it that repeats its widths: each name written in a transparent color, 1.625rem for a
// separator and its gaps, and 1.5rem for the button. Markers 4, 7 and 1 hang below in the same way, and
// 2 is at its side. The stage is `ltr`, since its English names read left to right on any page.
/**
 * The parts of an `lg` trail whose second step is collapsed, with the focus ring on the parent.
 *
 * 1. **Container** — The root, a `<nav>` with a name. It has no edge of its own.
 * 2. **List** — An `<ol>` with one item for each step, which wraps between them.
 * 3. **Step** — A Link to a page above this one.
 * 4. **Separator** — A chevron before every step but the first, hidden from assistive technologies.
 * 5. **More button** — Optional. A "…" that opens the collapsed steps of a very deep trail.
 * 6. **Current page** — The last step. It's still a link, in heavier text.
 * 7. **Focus ring** — An outline around the step or the button that has keyboard focus.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div
				inert
				dir="ltr"
				class="_display:flex _padding-y:[3.5rem] _padding-inline-start:[2.75rem] _padding-inline-end:[0.75rem]"
			>
				<div class="_position:relative _font-size:md _line-height:[1.5] _white-space:nowrap">
					<IBreadcrumb label="Anatomy" size="lg" maxItems={3} items={items}>
						{{
							item: ({ item, current }) => (
								<ILink
									class={item.href === "#radios" ? "breadcrumb-anatomy-focus" : undefined}
									variant="standalone"
									label={item.label}
									href={item.href}
									aria-current={current ? "page" : undefined}
								/>
							),
						}}
					</IBreadcrumb>
					{/* The container has no edge of its own, so this dashed line stands for it. */}
					<span
						aria-hidden="true"
						class="_position:absolute _inset:[0] _outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[8px]"
					/>
					<span
						aria-hidden="true"
						class="_position:absolute _bottom:[calc(100%_-_0.25rem)] _inset-inline-start:[0] _display:flex _align-items:[flex-start]"
					>
						<span
							aria-hidden="true"
							data-anatomy="3"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								3
							</span>
							<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
							<span class="_height:[0] _color:[transparent]">Home</span>
						</span>
						<span class="_flex-shrink:[0] _width:[1.625rem]" />
						<span
							aria-hidden="true"
							data-anatomy="5"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0] _width:[1.5rem]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								5
							</span>
							<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
						</span>
						<span class="_flex-shrink:[0] _width:[1.625rem]" />
						<span class="_flex-shrink:[0] _height:[0] _color:[transparent]">Radios</span>
						<span class="_flex-shrink:[0] _width:[1.625rem]" />
						<span
							aria-hidden="true"
							data-anatomy="6"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0]"
						>
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								6
							</span>
							<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
							<span class="_height:[0] _color:[transparent] _font-weight:semibold">Solo</span>
						</span>
					</span>
					<span
						aria-hidden="true"
						class="_position:absolute _top:[calc(100%_-_0.25rem)] _inset-inline-start:[0] _display:flex _align-items:[flex-start]"
					>
						<span class="_flex-shrink:[0] _height:[0] _color:[transparent]">Home</span>
						<span
							aria-hidden="true"
							data-anatomy="4"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0] _width:[1.625rem]"
						>
							<span class="_width:[0] _height:[1.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								4
							</span>
						</span>
						<span class="_flex-shrink:[0] _width:[1.5rem]" />
						<span class="_flex-shrink:[0] _width:[1.625rem]" />
						<span
							aria-hidden="true"
							data-anatomy="7"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0]"
						>
							<span class="_height:[0] _color:[transparent]">Radios</span>
							<span class="_width:[0] _height:[1.25rem] _margin-top:[0.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								7
							</span>
						</span>
						<span class="_flex-shrink:[0] _width:[1.625rem]" />
						<span
							aria-hidden="true"
							data-anatomy="1"
							class="_display:flex _flex-direction:column _align-items:center _flex-shrink:[0]"
						>
							<span class="_height:[0] _color:[transparent] _font-weight:semibold">Solo</span>
							<span class="_width:[0] _height:[1rem] _margin-top:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
							<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
								1
							</span>
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="2"
						class="_position:absolute _top:[50%] _inset-inline-end:[100%] _margin-top:[-0.625rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							2
						</span>
						<span class="_width:[1.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
				</div>
			</div>
		</div>
	);
}
