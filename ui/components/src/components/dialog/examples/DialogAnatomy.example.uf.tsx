import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IDialog from "../styled/IDialog.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. An open dialog would cover the page around an embed and take its focus, so this one
// stays closed, and two classes show it in place. The stage draws the backdrop, in the color
// `createOverlayRecipes.ts` gives it.
//
// The panel keeps `1rem` free on each side of the stage's padding, so it starts `2.5rem` in. Each line
// is white over the backdrop, then takes the text's color over the panel. The header's markers are
// placed from the top, by their lines of text in the title's size, and the body's and the actions' from the bottom, so a
// description that wraps moves none of them. A bracket value can't hold a `+`, and subtracting a
// negative length adds it.
/**
 * The parts of a large dialog, with a form in its body.
 *
 * 1. **Backdrop** — The `::backdrop` behind the dialog, which dims the page while it's open.
 * 2. **Panel** — The `<dialog>` itself, in the top layer while it's open. It's never wider or taller than the screen, less a margin.
 * 3. **Title** — The `<h2>` that names the dialog.
 * 4. **Close button** — An icon-only Button named "Close". An alert dialog has none.
 * 5. **Description** — An optional sentence or two, which screen readers read after the title.
 * 6. **Body** — Your content, like a message or a form. It's the only part that scrolls when the dialog doesn't fit the screen.
 * 7. **Actions** — The Buttons that answer the dialog, in the order people read them.
 *
 * @category Components/Overlays/Dialog
 */
export default function DialogAnatomy() {
	const name = ref("Ada Lovelace");

	return (
		<div
			inert
			class="_position:relative _width:[32rem] _max-width:[100%] _padding-y:[2.5rem] _padding-x:[1.5rem] _background-color:[#000000bf]"
		>
			<IDialog
				id="anatomy"
				title="Edit profile"
				description="Your name, as other people see it."
				size="lg"
				class="_display:flex _position:static"
			>
				{{
					default: () => (
						<div class="_display:flex _flex-direction:column _gap:xs">
							<label for="anatomy-name" class="_font-size:sm _font-weight:medium">
								Full name
							</label>
							<IInput id="anatomy-name" v-model:value={name.value} />
						</div>
					),
					actions: () => (
						<>
							<IButton variant="outline" label="Cancel" />
							<IButton color="primary" label="Save" />
						</>
					),
				}}
			</IDialog>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[0.25rem]"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:white" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _font-size:lg _top:[calc(3.5rem_-_-0.75em)] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _font-size:lg _top:[calc(3.5rem_-_-0.75em)] _inset-inline-end:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _font-size:lg _top:[calc(3.75rem_-_-2.1em)] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _bottom:[9.25rem] _inset-inline-start:[0.25rem] _margin-bottom:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="7"
				class="_position:absolute _bottom:[4.75rem] _inset-inline-end:[0.25rem] _margin-bottom:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					7
				</span>
			</span>
		</div>
	);
}
