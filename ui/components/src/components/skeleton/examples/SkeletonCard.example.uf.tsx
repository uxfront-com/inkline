import "virtual:styleframe.css";
import ISkeleton from "../styled/ISkeleton.uf.tsx";

/**
 * A card's image, title and text. It isn't a Card, whose heading would have no name until it loads.
 *
 * @category Components/Feedback/Skeleton
 */
export default function SkeletonCard() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<p role="status" class="_margin:0">
				Loading the project
			</p>
			<div class="_display:flex _flex-direction:column _gap:sm _padding-bottom:md _overflow:hidden _border-width:[1px] _border-style:solid _border-color:gray-400 _border-radius:md">
				<div class="_height:[12rem]">
					<ISkeleton shape="block" />
				</div>
				<p class="_margin:0 _padding-inline:md _font-size:md _font-weight:semibold">
					<ISkeleton class="_width:[50%]" />
				</p>
				<p class="_margin:0 _padding-inline:md">
					<ISkeleton lines={2} />
				</p>
			</div>
		</div>
	);
}
