import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IEmptyState from "../styled/IEmptyState.uf.tsx";
import { PICTURES } from "./pictures";

/**
 * One in place of a list of projects, there when the page loads, so it has no `announce`.
 *
 * @category Components/Feedback/Empty State
 */
export default function EmptyStatePlayground() {
	return (
		<IEmptyState heading="No projects yet">
			{{
				media: () => (
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d={PICTURES.folder} />
					</svg>
				),
				default: () => "Projects hold your team's work.",
				actions: () => <IButton color="primary" label="Add project" />,
			}}
		</IEmptyState>
	);
}
