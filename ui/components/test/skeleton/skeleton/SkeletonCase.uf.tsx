// A harness parent for the styled skeleton, in a box 200px wide. `plain` passes both props on. `filled`
// has a block with no class, in a container 90px tall. `sized` has a circle and a block with the
// classes of the page's own that the test defines. `directions` has three lines in a right-to-left
// part of the page. `swap` shows a skeleton or its text at two font sizes, above a paragraph that
// shouldn't move.
import ISkeleton from "../../../src/components/skeleton/styled/ISkeleton.uf.tsx";

export default function SkeletonCase({
	scenario = "plain",
	shape,
	lines,
	loading = true,
}: {
	scenario?: "plain" | "filled" | "sized" | "directions" | "swap";
	shape?: "text" | "circle" | "block";
	lines?: number;
	loading?: boolean;
}) {
	return (
		<div style="width: 200px">
			{scenario === "plain" ? <ISkeleton shape={shape} lines={lines} /> : null}
			{scenario === "filled" ? (
				<div style="height: 90px">
					<ISkeleton shape="block" />
				</div>
			) : null}
			{scenario === "sized" ? (
				<div>
					<ISkeleton shape="circle" class="page-avatar" />
					<ISkeleton shape="block" class="page-photo" />
				</div>
			) : null}
			{scenario === "directions" ? (
				<div dir="rtl">
					<ISkeleton lines={3} />
				</div>
			) : null}
			{scenario === "swap" ? (
				<div>
					<p style="margin: 0; font-size: 13px; line-height: 1.45">
						{loading ? <ISkeleton lines={2} /> : "Your train leaves on Friday, from platform 4."}
					</p>
					<p style="margin: 0; font-size: 27px; line-height: 1.3">
						{loading ? <ISkeleton /> : "Lisbon"}
					</p>
					<p data-below="">Below</p>
				</div>
			) : null}
		</div>
	);
}
