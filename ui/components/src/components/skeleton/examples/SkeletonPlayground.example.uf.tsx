import "virtual:styleframe.css";
import ISkeleton from "../styled/ISkeleton.uf.tsx";

/**
 * One skeleton, with its shape and its lines left to their defaults.
 *
 * @category Components/Feedback/Skeleton
 */
export default function SkeletonPlayground() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<ISkeleton />
		</div>
	);
}
