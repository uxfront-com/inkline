// A harness parent for the styled progress bar, in a box 200px wide. `value` reaches the `plain` bar.
// `restyled` has a class and an id of the page's own. `sizes` and `colors` have a bar of each.
// `directions` has a known and an unknown bar in a right-to-left part of the page, and an unknown one
// in a left-to-right part inside that.
import IProgress from "../../../src/components/progress/styled/IProgress.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
const colors = [
	"primary",
	"secondary",
	"success",
	"info",
	"warning",
	"error",
	"neutral",
	"light",
	"dark",
] as const;

export default function ProgressCase({
	scenario = "plain",
	value,
}: {
	scenario?: "plain" | "restyled" | "sizes" | "colors" | "directions";
	value?: number | null;
}) {
	return (
		<div style="width: 200px">
			{scenario === "plain" ? <IProgress label="Uploading files" value={value} /> : null}
			{scenario === "restyled" ? (
				<IProgress label="Uploading files" value={45} id="mine" class="extra" />
			) : null}
			{scenario === "sizes" ? (
				<div>
					{sizes.map((size) => (
						<IProgress key={size} label={size} size={size} value={60} />
					))}
				</div>
			) : null}
			{scenario === "colors" ? (
				<div>
					{colors.map((color) => (
						<IProgress key={color} label={color} color={color} value={60} />
					))}
				</div>
			) : null}
			{scenario === "directions" ? (
				<div dir="rtl">
					<IProgress label="Known" value={30} />
					<IProgress label="Unknown" />
					<div dir="ltr">
						<IProgress label="Unknown, left to right" />
					</div>
				</div>
			) : null}
		</div>
	);
}
