import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IAlert from "../styled/IAlert.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The markers sit in the stage's padding, outside the alert, and each line reaches into
// the part it points at. The message's marker sits in a box around the message, at its end, so it
// follows a heading that wraps, and the actions' is placed from the bottom for the same reason.
/**
 * The parts of an alert, with all of them.
 *
 * 1. **Container** — The box around it all, with a border and a tint of the type's color. It has no role.
 * 2. **Icon** — A different shape for each type, hidden from assistive technologies.
 * 3. **Heading** — Optional. A short first line in strong text, and a real heading only when you give it a level.
 * 4. **Message** — What happened, and what people can do about it. Screen readers hear the type before the text, like "Error".
 * 5. **Actions** — Optional. Buttons and links, under the message.
 * 6. **Close button** — Optional. A Button, named "Close", last in the DOM and at the end of the first row on screen.
 *
 * @category Components/Feedback/Alert
 */
export default function AlertAnatomy() {
	return (
		<div
			inert
			class="_position:relative _width:[30rem] _max-width:[100%] _padding:[2.5rem] _font-size:md _box-sizing:[border-box]"
		>
			<IAlert type="error" heading="Payment failed" size="lg" closable={true}>
				{{
					default: () => (
						<span class="_position:relative _display:block">
							Your bank declined the card.
							<span
								aria-hidden="true"
								data-anatomy="4"
								class="_position:absolute _top:[0.75em] _margin-top:[-0.625rem] _inset-inline-start:[100%] _display:flex _align-items:center"
							>
								<span class="_width:[4.5625rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
								<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
									4
								</span>
							</span>
						</span>
					),
					actions: () => <IButton size="sm" variant="outline" label="Change card" />,
				}}
			</IAlert>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _bottom:[0.25rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0.25rem] _inset-inline-start:[3.6875rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[2rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[0.25rem] _inset-inline-start:[8rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[0] _height:[2.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _bottom:[4.5625rem] _margin-bottom:[-0.625rem] _inset-inline-start:[0.25rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
				<span class="_width:[4.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _top:[0.25rem] _inset-inline-end:[3.6875rem] _display:flex _flex-direction:column _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
				<span class="_width:[0] _height:[2rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
