import "virtual:styleframe.css";
import ISkeleton from "../styled/ISkeleton.uf.tsx";

/**
 * The three shapes, in a post that's loading. A class sets the size of the circle and the height of
 * the block.
 *
 * @category Components/Feedback/Skeleton
 */
export default function SkeletonShapes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<p role="status" class="_margin:0">
				Loading the post
			</p>
			<div class="_display:flex _align-items:center _gap:sm">
				<ISkeleton shape="circle" class="_width:[3rem]" />
				<div class="_flex-grow:[1]">
					<ISkeleton lines={2} />
				</div>
			</div>
			<ISkeleton shape="block" class="_height:[8rem]" />
		</div>
	);
}
