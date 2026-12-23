import "virtual:styleframe.css";
import IBadge from "../styled/IBadge.uf.tsx";

/**
 * A count in German, and a status in Arabic, which mirrors in a right-to-left layout.
 *
 * @category Components/Feedback/Badge
 */
export default function BadgeLanguages() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			<p lang="de" class="_margin:[0]">
				Posteingang{" "}
				<IBadge
					class="_vertical-align:middle"
					label="3"
					accessibleLabel="3 ungelesene Nachrichten"
				/>
			</p>
			<p dir="rtl" lang="ar" class="_margin:[0]">
				<IBadge color="success" variant="soft" label="مدفوع">
					{{
						leading: () => (
							<svg
								viewBox="0 0 24 24"
								width="1em"
								height="1em"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M20 6 9 17l-5-5" />
							</svg>
						),
					}}
				</IBadge>
			</p>
		</div>
	);
}
