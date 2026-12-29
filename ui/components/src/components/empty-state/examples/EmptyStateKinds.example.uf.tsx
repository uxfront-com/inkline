import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IEmptyState from "../styled/IEmptyState.uf.tsx";
import { PICTURES } from "./pictures";

/**
 * The five kinds: nothing yet, nothing found, all done, no access and failed to load. They differ only
 * in their words, their picture and their action.
 *
 * @category Components/Feedback/Empty State
 */
export default function EmptyStateKinds() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(16rem,100%),1fr))] _gap:sm _width:[100%]">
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
					actions: () => <IButton size="sm" color="primary" label="Add project" />,
				}}
			</IEmptyState>
			<IEmptyState heading="No projects match">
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
							<path d={PICTURES.search} />
						</svg>
					),
					default: () => "Check the spelling, or try fewer words.",
					actions: () => <IButton size="sm" variant="outline" label="Clear search" />,
				}}
			</IEmptyState>
			<IEmptyState heading="You're all caught up">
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
							<path d={PICTURES.check} />
						</svg>
					),
					default: () => "New notifications show up here.",
				}}
			</IEmptyState>
			<IEmptyState heading="You need access to billing">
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
							<path d={PICTURES.lock} />
						</svg>
					),
					default: () => "Ada Lovelace owns this team and can give it to you.",
					actions: () => <IButton size="sm" variant="outline" label="Ask for access" />,
				}}
			</IEmptyState>
			<IEmptyState heading="Projects didn't load">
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
							<path d={PICTURES.cloud} />
						</svg>
					),
					default: () => "Check your connection, then try again.",
					actions: () => <IButton size="sm" variant="outline" label="Try again" />,
				}}
			</IEmptyState>
		</div>
	);
}
