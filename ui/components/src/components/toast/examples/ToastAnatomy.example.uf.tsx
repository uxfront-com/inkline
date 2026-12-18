import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. A real stack opens in the top layer, in the corner of the window, so this one is the
// Toaster's markup drawn in place, with no `toast()` call, which also shows it on Astro. Two toasts
// show every part: the first has the icon, the message and the close button, the second an action.
//
// The markers sit in the stage's padding, outside the stack, and each line reaches into the toast it
// points at. They're placed from the top, by the toasts' rows, so a longer message moves none of them.
/**
 * The parts of a toast, on a stack of two.
 *
 * 1. **Stack** — The landmark that holds every toast, named "Notifications (F8)". It's a closed popover while no toast shows.
 * 2. **Icon** — A different shape for each type, hidden from assistive technologies.
 * 3. **Message** — A few words on what happened, like "Changes saved", after its type, which screen readers hear and the icon shows.
 * 4. **Action** — Optional. One Button, like Undo, for something people can also do elsewhere.
 * 5. **Close button** — A Button, named "Close", on every toast, last in it.
 *
 * @category Components/Feedback/Toast
 */
export default function ToastAnatomy() {
	return (
		<div
			inert
			class="_position:relative _width:[26rem] _max-width:[100%] _padding-y:[2.5rem] _padding-x:[2.5rem]"
		>
			<section aria-label="Notifications (F8)" class="toaster">
				<ol data-slot="list">
					<li data-slot="toast" data-id="toast-2" data-type="success">
						<svg
							data-slot="icon"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM8 12l3 3 5-6" />
						</svg>
						<p data-slot="message">
							<span data-slot="type">Success: </span>Changes saved
						</p>
						<IButton data-slot="close" label="Close" variant="ghost" size="xs" iconOnly={true}>
							{{
								leading: () => (
									<svg
										viewBox="0 0 24 24"
										width="1em"
										height="1em"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
									>
										<path d="M18 6 6 18M6 6l12 12" />
									</svg>
								),
							}}
						</IButton>
					</li>
					<li data-slot="toast" data-id="toast-1" data-type="info">
						<svg
							data-slot="icon"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 16v-4M12 8h.01" />
						</svg>
						<p data-slot="message">"Weekly report" archived</p>
						<IButton data-slot="action" label="Undo" variant="outline" size="sm" />
						<IButton data-slot="close" label="Close" variant="ghost" size="xs" iconOnly={true}>
							{{
								leading: () => (
									<svg
										viewBox="0 0 24 24"
										width="1em"
										height="1em"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
									>
										<path d="M18 6 6 18M6 6l12 12" />
									</svg>
								),
							}}
						</IButton>
					</li>
				</ol>
			</section>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[0.5rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[3.5rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[2.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[1.25rem] _inset-inline-start:[6.5rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _bottom:[0.25rem] _inset-inline-end:[6.5rem] _display:flex _flex-direction:column-reverse _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _top:[3.5rem] _inset-inline-end:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_width:[2.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
			</span>
		</div>
	);
}
