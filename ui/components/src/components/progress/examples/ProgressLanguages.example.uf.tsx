import "virtual:styleframe.css";
import IProgress from "../styled/IProgress.uf.tsx";

/**
 * A known and an unknown bar in a right-to-left language. The fill starts from the right, and the
 * unknown one moves to the left.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressLanguages() {
	return (
		<div
			dir="rtl"
			lang="ar"
			class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm"
		>
			<div class="_display:flex _flex-direction:column _gap:xs">
				<div class="_display:flex _justify-content:[space-between] _gap:sm">
					<span id="languages-upload">جارٍ رفع الملفات</span>
					<span>٣ من ١٠ ملفات</span>
				</div>
				<IProgress ariaLabelledby="languages-upload" value={3} max={10} valueText="٣ من ١٠ ملفات" />
			</div>
			<div class="_display:flex _flex-direction:column _gap:xs">
				<span id="languages-export">جارٍ تجهيز ملف التصدير</span>
				<IProgress ariaLabelledby="languages-export" />
			</div>
		</div>
	);
}
