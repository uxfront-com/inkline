import "virtual:styleframe.css";
import IPlaceholder from "../styled/IPlaceholder.uf.tsx";

// The sidebar goes under the content when they don't fit side by side, with no breakpoint.
/**
 * A page wireframe: a header, a picture and a sidebar nobody has built yet, around a heading and a
 * sentence that are real.
 *
 * @category Components/Feedback/Placeholder
 */
export default function PlaceholderPage() {
	return (
		<div class="_display:flex _flex-wrap:wrap _gap:md _width:[42rem] _max-width:[100%]">
			<IPlaceholder label="Logo, navigation and search" class="_width:full" />
			<div class="_display:flex _flex-direction:column _gap:sm _flex-grow:[3] _flex-basis:[16rem]">
				<IPlaceholder label="Photo of the team" class="_aspect-ratio:[16_/_9]" />
				<h2 class="_margin:0 _font-size:lg _font-weight:semibold">Meet the team</h2>
				<p class="_margin:0">We're twelve people in four time zones.</p>
			</div>
			<IPlaceholder
				label="Open roles"
				class="_flex-grow:[1] _flex-basis:[9rem] _min-height:[6rem]"
			/>
		</div>
	);
}
