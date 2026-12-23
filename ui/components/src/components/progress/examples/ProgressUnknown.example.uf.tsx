import "virtual:styleframe.css";
import IProgress from "../styled/IProgress.uf.tsx";

/**
 * A long wait nobody can measure: no value, with words that say what's happening and that people can
 * leave.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressUnknown() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<div class="_display:flex _flex-direction:column _gap:xs">
				<span id="unknown-export">Preparing your export</span>
				<IProgress ariaLabelledby="unknown-export" ariaDescribedby="unknown-hint" />
				<p id="unknown-hint" class="_margin:0 _color:text-weak">
					Collecting your files. You can close this page, and we'll email you when it's ready.
				</p>
			</div>
		</div>
	);
}
