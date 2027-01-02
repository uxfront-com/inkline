import "virtual:styleframe.css";
import IPlaceholder from "../styled/IPlaceholder.uf.tsx";

/**
 * One placeholder, as wide as its container, with a label to change.
 *
 * @controls IPlaceholder.label
 * @category Components/Feedback/Placeholder
 */
export default function PlaceholderPlayground() {
	return (
		<div class="_width:[24rem] _max-width:[100%]">
			<IPlaceholder label="Hero image" class="_min-height:[8rem]" />
		</div>
	);
}
