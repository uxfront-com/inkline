import "virtual:styleframe.css";
import ITabs from "../styled/ITabs.uf.tsx";
import { icons } from "./content";

const tabs = [
	{ value: "profile", label: "Profile" },
	{ value: "billing", label: "Billing" },
];

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`. A tab
// is positioned, so the markers of its parts are inside its slots and follow its text. The focus ring is
// drawn on the second tab as `useTabsRecipe.ts` draws it on `:focus-visible`: 2px solid `@color.focus`,
// 2px outside the tab. The root has no border, so a dashed outline shows its edge.
/**
 * The parts of large Tabs, with the first tab open and focus on the second.
 *
 * 1. **List** — The row or column of tabs, with `role="tablist"` and a name.
 * 2. **Tab** — One tab, a link to its panel with `role="tab"`.
 * 3. **Icon** — Optional. An icon before the label, hidden from assistive technologies.
 * 4. **Label** — The tab's text, a word or two. It names the panel too.
 * 5. **Mark** — The line that shows which tab is open.
 * 6. **Panel** — The open tab's content, with `role="tabpanel"`. The `item` around it, inside `panels`, hides it while its tab is closed.
 * 7. **Focus ring** — Outside the tab, so it never covers the mark. The panel has the same one.
 * 8. **Root** — Holds the list and the panels, and takes your class and attributes.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsAnatomy() {
	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:[24rem] _max-width:[100%] _padding-top:[4rem] _padding-bottom:[2rem] _padding-x:[2.5rem] _font-size:md"
		>
			<ITabs
				id="anatomy"
				label="Account"
				tabs={tabs}
				size="lg"
				class="_outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[8px]"
			>
				{{
					leading: (scope) =>
						scope.tab.value === "profile" ? (
							<>
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
								>
									<path d={icons[scope.tab.value]} />
								</svg>
								<span
									aria-hidden="true"
									data-anatomy="3"
									class="_position:absolute _top:[-2.75rem] _bottom:[50%] _inset-inline-start:[1.4375rem] _margin-inline-start:[-0.625rem] _margin-bottom:[0.5625rem] _flex-direction:column _display:flex _align-items:center"
								>
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										3
									</span>
									<span class="_width:[0] _flex-grow:[1] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								</span>
							</>
						) : null,
					tab: (scope) =>
						scope.tab.value === "profile" ? (
							<>
								<span class="_position:relative">
									{scope.tab.label}
									<span
										aria-hidden="true"
										data-anatomy="4"
										class="_position:absolute _bottom:[100%] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											4
										</span>
										<span class="_width:[0] _height:[calc(3rem_-_0.75em)] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									</span>
								</span>
								<span
									aria-hidden="true"
									data-anatomy="5"
									class="_position:absolute _top:[100%] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
								>
									<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										5
									</span>
								</span>
							</>
						) : (
							<>
								{scope.tab.label}
								<span
									aria-hidden="true"
									class="_position:absolute _top:[0] _bottom:[0] _inset-inline-start:[0] _inset-inline-end:[0] _border-radius:[0] _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[2px]"
								/>
								<span
									aria-hidden="true"
									data-anatomy="2"
									class="_position:absolute _bottom:[100%] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
								>
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										2
									</span>
									<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								</span>
								<span
									aria-hidden="true"
									data-anatomy="7"
									class="_position:absolute _top:[calc(100%_-_-4px)] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
								>
									<span class="_width:[0] _height:[0.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										7
									</span>
								</span>
							</>
						),
					panel: (scope) => (
						<p class="_margin:[0] _margin-top:[2rem] _padding:[1rem] _outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[-1px]">
							{scope.tab.label}'s panel
						</p>
					),
				}}
			</ITabs>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[7rem] _inset-inline-end:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _bottom:[calc(3rem_-_-0.75em)] _inset-inline-start:[0.25rem] _margin-bottom:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="8"
				class="_position:absolute _bottom:[calc(3rem_-_-0.75em)] _inset-inline-end:[0.25rem] _margin-bottom:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[0.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					8
				</span>
			</span>
		</div>
	);
}
