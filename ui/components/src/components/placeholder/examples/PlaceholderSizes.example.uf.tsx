import "virtual:styleframe.css";
import IPlaceholder from "../styled/IPlaceholder.uf.tsx";

/**
 * A ratio, a height and no size at all. The last has no label either, and still shows.
 *
 * @category Components/Feedback/Placeholder
 */
export default function PlaceholderSizes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%]">
			<IPlaceholder label="Video, 16:9" class="_aspect-ratio:[16_/_9]" />
			<IPlaceholder label="Map" class="_min-height:[6rem]" />
			<IPlaceholder />
		</div>
	);
}
