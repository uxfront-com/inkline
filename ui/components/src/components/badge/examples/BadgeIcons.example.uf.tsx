import "virtual:styleframe.css";
import IBadge from "../styled/IBadge.uf.tsx";

/**
 * An icon with text, and an icon only, which keeps its label as hidden text.
 *
 * @category Components/Feedback/Badge
 */
export default function BadgeIcons() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			<IBadge color="success" variant="soft" label="Paid">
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
			<IBadge color="error" variant="soft" label="Overdue">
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
							<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
							<path d="M12 9v4" />
							<path d="M12 17h.01" />
						</svg>
					),
				}}
			</IBadge>
			<IBadge color="info" label="Verified" iconOnly={true}>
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
							<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" />
							<path d="m16 9-5.5 5.5L8 12" />
						</svg>
					),
				}}
			</IBadge>
		</div>
	);
}
