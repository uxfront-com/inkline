import "virtual:styleframe.css";
import ILink from "../styled/ILink.uf.tsx";

/**
 * A leading icon that hints at a file, and a trailing one that points at the next step. Both are
 * decorative, so the text says it all.
 *
 * @category Components/Navigation/Link
 */
export default function LinkIcons() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:lg _font-size:sm">
			<ILink variant="standalone" label="Annual report (PDF, 2 MB)" href="#annual-report">
				{{
					leading: () => (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
							<path d="M14 2v4a2 2 0 0 0 2 2h4" />
							<path d="M10 9H8" />
							<path d="M16 13H8" />
							<path d="M16 17H8" />
						</svg>
					),
				}}
			</ILink>
			<ILink variant="standalone" label="All invoices" href="#all-invoices">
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
							<path d="M5 12h14" />
							<path d="m12 5 7 7-7 7" />
						</svg>
					),
				}}
			</ILink>
		</div>
	);
}
