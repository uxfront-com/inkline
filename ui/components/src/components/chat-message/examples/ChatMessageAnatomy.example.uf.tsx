import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. The message is as wide as the box around it, and the outline it draws when it has
// focus is drawn with classes, since nothing in an `inert` stage can take focus. The markers sit on
// that box: above the header's parts, and beside the others.
/**
 * The parts of a message, with every part, as it looks when a script has moved focus to it.
 *
 * 1. **Message** — The root, an `<article>` named by its author and its time.
 * 2. **Avatar** — Optional. The author's picture, hidden from screen readers, since the name is beside it.
 * 3. **Author** — Always there, in a heading, so people can jump from message to message. When the message is `continued`, only screen readers get it.
 * 4. **Time** — Optional. When the message was written, in the words people read.
 * 5. **Edited** — Shown when its author changed it.
 * 6. **Content** — What the message says, from text to code, pictures and sources. It's hidden while there's nothing in it.
 * 7. **Status** — Where the message stands, in words. It isn't there once the message is done.
 * 8. **Actions** — Optional. Buttons for this message, each named after it, and always in view.
 * 9. **Focus ring** — Drawn around the whole message when a script moves focus to it for people on a keyboard.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessageAnatomy() {
	return (
		<div inert class="_display:flex _justify-content:center _padding-inline:[2.5rem]">
			<div class="_position:relative _width:[12.5rem] _padding-top:[2.25rem] _padding-bottom:[2.25rem]">
				<IChatMessage
					class="_outline-width:[2px] _outline-style:solid _outline-color:focus _outline-offset:[4px] _border-radius:md"
					author="Claude"
					time="10:42"
					edited={true}
					status="failed"
				>
					{{
						avatar: () => <IAvatar size="sm" initials="C" />,
						default: () => "It's in your inbox.",
						actions: () => <IButton size="xs" variant="outline" label="Try again" />,
					}}
				</IChatMessage>
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _bottom:[1.5rem] _inset-inline-end:[100%] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[2.625rem] _inset-inline-end:[100%] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[0] _inset-inline-start:[4rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[0] _inset-inline-start:[7rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _top:[0] _inset-inline-start:[9.75rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
					<span class="_width:[0] _height:[0.75rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="6"
					class="_position:absolute _top:[4.6875rem] _inset-inline-start:[12rem] _display:flex _align-items:center"
				>
					<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						6
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="7"
					class="_position:absolute _top:[7rem] _inset-inline-start:[5.25rem] _display:flex _align-items:center"
				>
					<span class="_width:[8.25rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						7
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="8"
					class="_position:absolute _top:[8.6875rem] _inset-inline-start:[7.5rem] _display:flex _align-items:center"
				>
					<span class="_width:[6rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						8
					</span>
				</span>
				<span
					aria-hidden="true"
					data-anatomy="9"
					class="_position:absolute _bottom:[0] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[0.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						9
					</span>
				</span>
			</div>
		</div>
	);
}
