import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./DrawerAnatomy.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICheckboxGroup from "../../checkbox/styled/ICheckboxGroup.uf.tsx";
import IDrawer from "../styled/IDrawer.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. An open drawer would cover the page around an embed and take its focus, so this one
// stays closed, and `DrawerAnatomy.css` shows it in place, on a stand-in for the screen, in the color
// `createOverlayRecipes.ts` gives the backdrop.
//
// The markers beside the panel are white over the backdrop, and the rest take the page's text color.
// The header's are placed from the top, by their lines of text in the title's size, and the body's and
// the actions' from the bottom, so a description that wraps moves none of them. A bracket value can't
// hold a `+`, and subtracting a negative length adds it.
/**
 * The parts of a large drawer at the end of the screen, with filters in its body.
 *
 * 1. **Backdrop** — The `::backdrop` behind the drawer, which dims the page while it's open.
 * 2. **Panel** — The `<dialog>` itself, on one edge of the screen, with a border on the side that faces the page.
 * 3. **Title** — The `<h2>` that names the drawer.
 * 4. **Close button** — An icon-only Button named "Close". It's always there.
 * 5. **Description** — An optional sentence or two, which screen readers read after the title.
 * 6. **Body** — Your content, like a set of filters or a form. It's the only part that scrolls when the drawer doesn't fit the screen.
 * 7. **Actions** — The Buttons at the end, like Clear and Show results, in the order people read them.
 *
 * @category Components/Overlays/Drawer
 */
export default function DrawerAnatomy() {
	const status = ref(["active"]);

	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:[36rem] _max-width:[100%] _padding-top:[2.5rem] _padding-inline-end:[2.5rem]"
		>
			<div class="drawer-anatomy _position:relative _height:[24rem] _background-color:[#000000bf]">
				<IDrawer
					id="anatomy"
					title="Filters"
					description="Narrow down the list of projects."
					size="lg"
				>
					{{
						default: () => (
							<ICheckboxGroup
								name="anatomy-status"
								legend="Status"
								options={[
									{ value: "active", label: "Active" },
									{ value: "paused", label: "Paused" },
								]}
								v-model:value={status.value}
							/>
						),
						actions: () => (
							<>
								<IButton variant="outline" label="Clear" />
								<IButton color="primary" label="Show results" />
							</>
						),
					}}
				</IDrawer>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _bottom:[0.5rem] _inset-inline-start:[0.5rem]"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute drawer-anatomy-beside _font-size:lg _top:[calc(1rem_-_-0.75em)] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
					<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute drawer-anatomy-beside _font-size:lg _top:[calc(1.25rem_-_-2.1em)] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
					<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
					<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute drawer-anatomy-beside _bottom:[9rem] _margin-bottom:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
					<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
					<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _inset-inline-end:[8rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _inset-inline-end:[0] _font-size:lg _top:[calc(3.5rem_-_-0.75em)] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="7"
				class="_position:absolute _inset-inline-end:[0] _bottom:[2.25rem] _margin-bottom:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					7
				</span>
			</span>
		</div>
	);
}
