import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IProgress from "../styled/IProgress.uf.tsx";

// Astro runs no client code, so there the bar stays unknown.
/**
 * A button that finds out how much there is to do, so the same bar goes from no value to 12 of 40
 * files.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressBecomesKnown() {
	const counted = ref(false);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<div class="_display:flex _flex-direction:column _gap:xs">
				<div class="_display:flex _justify-content:[space-between] _gap:sm">
					<span id="becomes-known-export">Preparing your export</span>
					<span>{counted.value ? "12 of 40 files" : "Counting your files"}</span>
				</div>
				<IProgress
					ariaLabelledby="becomes-known-export"
					value={counted.value ? 12 : null}
					max={40}
					valueText="12 of 40 files"
				/>
			</div>
			<div>
				<IButton
					size="sm"
					variant="outline"
					label={counted.value ? "Start over" : "Finish counting"}
					onClick={() => (counted.value = !counted.value)}
				/>
			</div>
		</div>
	);
}
