import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";
import { icons } from "./content";

const files = [
	{ id: "docs", label: "Documents", children: [{ id: "plan", label: "Plan.md" }] },
	{ id: "photos", label: "Photos", lazy: true },
];

// The diagram pictures the list below, so the stage is `inert` and every marker is `aria-hidden`. A row
// is positioned, so the markers are inside the `item` slot, and follow the rows as they grow on a touch
// screen. The message's marker hangs from the branch above it, since a message has no slot. The focus
// ring is drawn on the second row as `useTreeViewRecipe.ts` draws it on `:focus-visible`: 2px solid
// `@color.focus`, 2px inside the row. The container has no border, so a dashed outline shows its edge.
/**
 * The parts of a large tree with checkboxes: a branch that's open, one that's loading, and focus on the
 * item between them.
 *
 * 1. **Container** — The root, a `<div>` with the `tree` role. It holds every item on screen, in one flat list, and takes your class and attributes.
 * 2. **Item** — A row, the whole width of the tree. It's a `<div>`, or an `<a>` when the item is a link. A bar at its start marks the selected one.
 * 3. **Guide** — One for each level above. It makes the indent, and draws a line down from the branch's chevron.
 * 4. **Toggle** — The chevron of a branch. An item that never opens has an empty `spacer` there, so the names line up.
 * 5. **Check** — The box, in a tree where people can select several. It's empty, checked or mixed.
 * 6. **Icon** — What the `icon` slot shows, like a folder. Without the slot, it takes no room.
 * 7. **Label** — The item's name. It takes the rest of the row, and wraps.
 * 8. **Status** — A message in place of a branch's items. It says they're loading, that there are none or that the load failed.
 * 9. **Focus ring** — Inside the item, so a panel that scrolls can't cut it off.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewAnatomy() {
	const expanded = ref(["docs", "photos"]);

	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:[24rem] _max-width:[100%] _padding-top:[3.5rem] _padding-bottom:[1.5rem] _padding-x:[3rem]"
		>
			<ITreeView
				label="Files"
				items={files}
				selection="multiple"
				size="lg"
				v-model:expanded={expanded.value}
				class="_outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[8px]"
			>
				{{
					icon: (scope) => (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d={scope.item.id === "plan" ? icons.file : icons.folderOpen} />
						</svg>
					),
					item: (scope) =>
						scope.item.id === "docs" ? (
							<>
								<span class="_position:relative">
									{scope.item.label}
									<span
										aria-hidden="true"
										data-anatomy="7"
										class="_position:absolute _bottom:[100%] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											7
										</span>
										<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
									</span>
								</span>
								<span
									aria-hidden="true"
									data-anatomy="4"
									class="_position:absolute _bottom:[calc(100%_-_0.5rem)] _inset-inline-start:[1rem] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
								>
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										4
									</span>
									<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								</span>
								<span
									aria-hidden="true"
									data-anatomy="5"
									class="_position:absolute _bottom:[calc(100%_-_0.5rem)] _inset-inline-start:[2.75rem] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
								>
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										5
									</span>
									<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								</span>
								<span
									aria-hidden="true"
									data-anatomy="6"
									class="_position:absolute _bottom:[calc(100%_-_0.5rem)] _inset-inline-start:[4.375rem] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
								>
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										6
									</span>
									<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
								</span>
								<span
									aria-hidden="true"
									data-anatomy="1"
									class="_position:absolute _top:[0] _bottom:[0] _inset-inline-end:[-2.25rem] _display:flex _align-items:center"
								>
									<span class="_width:[0.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										1
									</span>
								</span>
							</>
						) : scope.item.id === "plan" ? (
							<>
								{scope.item.label}
								<span
									aria-hidden="true"
									class="_position:absolute _top:[0] _bottom:[0] _inset-inline-start:[0] _inset-inline-end:[0] _border-radius:md _outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[-2px]"
								/>
								<span
									aria-hidden="true"
									data-anatomy="3"
									class="_position:absolute _top:[0] _bottom:[0] _inset-inline-start:[-2.25rem] _display:flex _align-items:center"
								>
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										3
									</span>
									<span class="_width:[2rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
								</span>
								<span
									aria-hidden="true"
									data-anatomy="9"
									class="_position:absolute _top:[0] _bottom:[0] _inset-inline-end:[-2.25rem] _display:flex _align-items:center"
								>
									<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										9
									</span>
								</span>
							</>
						) : (
							<>
								{scope.item.label}
								<span
									aria-hidden="true"
									class="_position:absolute _top:[0] _bottom:[0] _inset-inline-start:[0] _inset-inline-end:[0] _outline-width:[1px] _outline-style:dashed _outline-color:text _outline-offset:[-1px]"
								/>
								<span
									aria-hidden="true"
									data-anatomy="2"
									class="_position:absolute _top:[0] _bottom:[0] _inset-inline-end:[-2.25rem] _display:flex _align-items:center"
								>
									<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										2
									</span>
								</span>
								<span
									aria-hidden="true"
									data-anatomy="8"
									class="_position:absolute _top:[100%] _height:[100%] _inset-inline-end:[-2.25rem] _display:flex _align-items:center"
								>
									<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
									<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
										8
									</span>
								</span>
							</>
						),
				}}
			</ITreeView>
		</div>
	);
}
