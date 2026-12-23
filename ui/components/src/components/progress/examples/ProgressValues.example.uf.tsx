import "virtual:styleframe.css";
import IProgress from "../styled/IProgress.uf.tsx";

const uploads = [
	{ id: "values-documents", name: "Documents", value: 0 },
	{ id: "values-videos", name: "Videos", value: 45 },
	{ id: "values-photos", name: "Photos", value: 100 },
];

/**
 * A task with nothing done, one that's partway and one that's finished, each with its name and its
 * percentage beside the bar.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressValues() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			{uploads.map((upload) => (
				<div key={upload.id} class="_display:flex _flex-direction:column _gap:xs">
					<div class="_display:flex _justify-content:[space-between] _gap:sm">
						<span id={upload.id}>{upload.name}</span>
						<span class="_font-variant-numeric:tabular-nums">{upload.value}%</span>
					</div>
					<IProgress ariaLabelledby={upload.id} value={upload.value} />
				</div>
			))}
		</div>
	);
}
