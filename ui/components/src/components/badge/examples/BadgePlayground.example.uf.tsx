import "virtual:styleframe.css";
import IBadge from "../styled/IBadge.uf.tsx";

/**
 * One badge with a leading icon, and every other prop left to its default.
 *
 * @category Components/Feedback/Badge
 */
export default function BadgePlayground() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			<IBadge label="New">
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
							<path d="M10.268 21a2 2 0 0 0 3.464 0" />
							<path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
						</svg>
					),
				}}
			</IBadge>
		</div>
	);
}
