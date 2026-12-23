import "virtual:styleframe.css";
import "./BadgeRestyle.css";
import IBadge from "../styled/IBadge.uf.tsx";

/**
 * A badge restyled by one class that sets its tokens: a pill in the primary color.
 *
 * @category Components/Feedback/Badge
 */
export default function BadgeRestyle() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			<IBadge class="restyle-badge" label="Beta">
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
							<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
							<path d="M6.453 15h11.094" />
							<path d="M8.5 2h7" />
						</svg>
					),
				}}
			</IBadge>
		</div>
	);
}
