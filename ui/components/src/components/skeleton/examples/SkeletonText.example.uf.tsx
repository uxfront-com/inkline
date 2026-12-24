import "virtual:styleframe.css";
import ISkeleton from "../styled/ISkeleton.uf.tsx";

/**
 * One line at a heading's size, and three lines of a paragraph. Each takes its height from the text
 * it's in. The first is a `<p>` with a heading's look, since a heading with only a skeleton in it has
 * no name.
 *
 * @category Components/Feedback/Skeleton
 */
export default function SkeletonText() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<p role="status" class="_margin:0">
				Loading the article
			</p>
			<div class="_display:flex _flex-direction:column _gap:xs">
				<p class="_margin:0 _font-size:2xl _font-weight:semibold">
					<ISkeleton class="_width:[75%]" />
				</p>
				<p class="_margin:0">
					<ISkeleton lines={3} />
				</p>
			</div>
		</div>
	);
}
