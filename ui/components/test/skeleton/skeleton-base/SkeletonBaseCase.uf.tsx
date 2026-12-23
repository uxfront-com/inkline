// A harness parent for the headless skeleton, with no recipe. `plain` passes both props on.
// `not-a-number` and `endless` set the two counts that JSON can't carry. `attributes` gives it an id,
// a class and a data attribute of the page's own.
import ISkeletonBase from "../../../src/components/skeleton/headless/ISkeletonBase.uf.tsx";

export default function SkeletonBaseCase({
	scenario = "plain",
	shape,
	lines,
}: {
	scenario?: "plain" | "not-a-number" | "endless" | "attributes";
	shape?: "text" | "circle" | "block";
	lines?: number;
}) {
	return (
		<div>
			{scenario === "plain" ? <ISkeletonBase shape={shape} lines={lines} /> : null}
			{scenario === "not-a-number" ? <ISkeletonBase lines={Number.NaN} /> : null}
			{scenario === "endless" ? <ISkeletonBase lines={Number.POSITIVE_INFINITY} /> : null}
			{scenario === "attributes" ? (
				<ISkeletonBase shape="circle" id="photo" class="photo" data-page="profile" />
			) : null}
		</div>
	);
}
