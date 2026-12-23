import "virtual:styleframe.css";
import IProgress from "../styled/IProgress.uf.tsx";

/**
 * One bar, 3 of 10 files along, with its color and its size left to their defaults.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressPlayground() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<IProgress label="Uploading files" value={3} max={10} valueText="3 of 10 files" />
		</div>
	);
}
