import "virtual:styleframe.css";
import ILink from "../styled/ILink.uf.tsx";

/**
 * Links in Arabic, right to left. The icon moves to the left of its text by itself, and its arrow is
 * drawn pointing the way the page reads.
 *
 * @category Components/Navigation/Link
 */
export default function LinkLanguages() {
	return (
		<div class="_display:flex _justify-content:center">
			<div
				dir="rtl"
				lang="ar"
				class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:sm _font-size:sm _color:text"
			>
				<p class="_margin:[0]">
					اقرأ <ILink label="سياسة الخصوصية" href="#privacy-ar" /> قبل التسجيل.
				</p>
				<ILink variant="standalone" label="كل الفواتير" href="#invoices-ar">
					{{
						trailing: () => (
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M19 12H5" />
								<path d="m12 19-7-7 7-7" />
							</svg>
						),
					}}
				</ILink>
			</div>
		</div>
	);
}
