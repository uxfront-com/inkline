import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";
import { ada } from "./photos";

// The diagram pictures the list in the doc comment, so each stage is `inert` and every marker is
// `aria-hidden`. The avatars are `xl`, 4rem each way, 2.5rem from the top of their stage. Each line
// from above starts 1.5rem down and ends inside its part. The status's dot is 1.125rem wide, and its
// line ends inside it, in the end corner.
/**
 * The parts of a large avatar, on three of them, since one never shows all its parts at once: one with
 * initials and a status, one with a photo and one with the icon.
 *
 * 1. **Container** — The root, a `<span>`. It draws the background and has the avatar's one name.
 * 2. **Initials** — The letters your app gives, shown unchanged.
 * 3. **Photo** — Optional. An `<img>` with an empty `alt`, over the initials or the icon.
 * 4. **Icon** — Shown when there are no initials. A person, or your own icon.
 * 5. **Status** — Optional. A dot in the end corner, with a ring around it and a shape for each status.
 *
 * @category Components/Data Display/Avatar
 * @requires interactivity
 */
export default function AvatarAnatomy() {
	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _gap:sm">
			<div inert class="_position:relative _display:flex _padding:[2.5rem]">
				<IAvatar size="xl" initials="AL" status="online" />
				<span
					aria-hidden="true"
					data-anatomy="1"
					class="_position:absolute _top:[50%] _inset-inline-start:[0.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						1
					</span>
					<span class="_width:[1rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="2"
					class="_position:absolute _top:[0.25rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						2
					</span>
					<span class="_width:[0] _height:[2.375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
				<span
					aria-hidden="true"
					data-anatomy="5"
					class="_position:absolute _bottom:[0.25rem] _inset-inline-end:[2.4375rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_width:[0] _height:[1.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						5
					</span>
				</span>
			</div>
			<div inert class="_position:relative _display:flex _padding-y:[2.5rem] _padding-x:[0.5rem]">
				<IAvatar size="xl" src={ada} />
				<span
					aria-hidden="true"
					data-anatomy="3"
					class="_position:absolute _top:[0.25rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						3
					</span>
					<span class="_width:[0] _height:[1.5rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
			<div inert class="_position:relative _display:flex _padding-y:[2.5rem] _padding-x:[0.5rem]">
				<IAvatar size="xl" />
				<span
					aria-hidden="true"
					data-anatomy="4"
					class="_position:absolute _top:[0.25rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _display:flex _flex-direction:column _align-items:center"
				>
					<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
						4
					</span>
					<span class="_width:[0] _height:[2.25rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				</span>
			</div>
		</div>
	);
}
