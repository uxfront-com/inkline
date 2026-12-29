import "virtual:styleframe.css";
import IAlert from "../../alert/styled/IAlert.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDialog from "../../dialog/styled/IDialog.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. A Confirm Dialog draws a question only while it's open, over the whole page, so this one
// is built from the same parts: a closed Dialog, an Alert and two Buttons, which two classes show in
// place. The stage draws the backdrop, in the color `createOverlayRecipes.ts` gives it.
//
// The panel keeps `1rem` free on each side of the stage's padding, so it starts `2.5rem` in. Each line is
// white over the backdrop and takes the text's color over the panel. The header's markers are placed from
// the top, by their lines of text in the title's size, so a description that wraps moves none of them. The
// others sit on a corner of their part, since the Buttons wrap on a phone and the panel hides what's
// outside it. A bracket value can't hold a `+`, and subtracting a negative length adds it.
/**
 * The parts of a large question whose action failed.
 *
 * 1. **Backdrop** — The `::backdrop` behind the question. It dims the page, and a press on it answers nothing.
 * 2. **Panel** — The `<dialog>`, with the `alertdialog` role. It's the Dialog's own panel.
 * 3. **Title** — The `<h2>` that asks, like "Delete Atlas?". It names the question.
 * 4. **Description** — Optional. What happens if people say yes, in a sentence or two.
 * 5. **Error** — An Alert that says what went wrong. It's only there after an action fails.
 * 6. **No button** — The Button that changes nothing, like "Keep project". Focus starts here.
 * 7. **Yes button** — The Button that does it, like "Delete project".
 *
 * @category Components/Overlays/Confirm Dialog
 */
export default function ConfirmDialogAnatomy() {
	return (
		<div
			inert
			class="_position:relative _width:[32rem] _max-width:[100%] _padding-y:[2.5rem] _padding-x:[1.5rem] _background-color:[#000000bf]"
		>
			<IDialog
				id="anatomy-question"
				role="alertdialog"
				title="Delete Atlas?"
				description="This deletes the project and its 12 files. You can't undo it."
				size="lg"
				class="_display:flex _position:static"
			>
				{{
					default: () => (
						<div class="_position:relative">
							<IAlert data-slot="error" type="error" size="sm">
								Atlas is still here. Try again.
							</IAlert>
							<span
								aria-hidden="true"
								data-anatomy="5"
								class="_position:absolute _top:[-0.625rem] _inset-inline-start:[-0.625rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
							>
								5
							</span>
						</div>
					),
					actions: () => (
						<>
							<span class="_position:relative _display:inline-flex">
								<IButton data-slot="cancel" variant="outline" label="Keep project" />
								<span
									aria-hidden="true"
									data-anatomy="6"
									class="_position:absolute _top:[-0.625rem] _inset-inline-start:[-0.625rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
								>
									6
								</span>
							</span>
							<span class="_position:relative _display:inline-flex">
								<IButton data-slot="confirm" color="error" label="Delete project" />
								<span
									aria-hidden="true"
									data-anatomy="7"
									class="_position:absolute _top:[-0.625rem] _inset-inline-start:[-0.625rem] _display:flex _align-items:center _justify-content:center _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums"
								>
									7
								</span>
							</span>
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
				class="_position:absolute _font-size:lg _top:[calc(3.5rem_-_-0.75em)] _margin-top:[-0.625rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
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
				class="_position:absolute _font-size:lg _top:[calc(3.75rem_-_-2.1em)] _margin-top:[-0.625rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:white _border-radius:full _background-color:white _color:black _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:white" />
				<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
