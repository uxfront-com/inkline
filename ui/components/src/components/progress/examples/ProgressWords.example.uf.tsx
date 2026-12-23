import "virtual:styleframe.css";
import IProgress from "../styled/IProgress.uf.tsx";

/**
 * A value in words that say more than its percentage, on screen and in `valueText`.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressWords() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<div class="_display:flex _flex-direction:column _gap:xs">
				<div class="_display:flex _justify-content:[space-between] _gap:sm">
					<span id="words-upload">Uploading files</span>
					<span>3 of 10 files</span>
				</div>
				<IProgress ariaLabelledby="words-upload" value={3} max={10} valueText="3 of 10 files" />
			</div>
		</div>
	);
}
