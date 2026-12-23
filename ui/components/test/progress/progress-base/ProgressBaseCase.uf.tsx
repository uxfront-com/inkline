// A harness parent for the headless progress bar, with no recipe. `plain` passes every prop on.
// `labelled` is named and described by visible text, with a class, a style and an id of the page's
// own. `slotted` replaces the fill, and `unnamed` has no name, which warns in development.
import IProgressBase from "../../../src/components/progress/headless/IProgressBase.uf.tsx";

export default function ProgressBaseCase({
	scenario = "plain",
	value,
	max,
	valueText,
	color,
	size,
}: {
	scenario?: "plain" | "labelled" | "slotted" | "unnamed";
	value?: number | null;
	max?: number;
	valueText?: string;
	color?: "primary" | "success";
	size?: "md" | "lg";
}) {
	return (
		<div>
			{scenario === "plain" ? (
				<IProgressBase
					label="Uploading files"
					value={value}
					max={max}
					valueText={valueText}
					color={color}
					size={size}
				/>
			) : null}
			{scenario === "labelled" ? (
				<div>
					<span id="upload-label">Uploading files</span>
					<IProgressBase
						ariaLabelledby="upload-label"
						ariaDescribedby="upload-hint"
						value={3}
						max={10}
						valueText="3 of 10 files"
						id="upload"
						class="mine"
						style="margin-top: 1px"
						data-page="files"
					/>
					<p id="upload-hint">This can take a few minutes.</p>
				</div>
			) : null}
			{scenario === "slotted" ? (
				<IProgressBase label="Uploading files" value={45}>
					{{
						indicator: () => <div class="fill" data-slot="indicator" aria-hidden="true" />,
					}}
				</IProgressBase>
			) : null}
			{scenario === "unnamed" ? <IProgressBase value={45} /> : null}
		</div>
	);
}
