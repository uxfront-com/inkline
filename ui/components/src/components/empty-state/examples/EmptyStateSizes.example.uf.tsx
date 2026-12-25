import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICard from "../../card/styled/ICard.uf.tsx";
import IEmptyState from "../styled/IEmptyState.uf.tsx";
import { PICTURES } from "./pictures";

/**
 * The three sizes: `sm` in a Card, `md` for a panel and `lg` for a page.
 *
 * @category Components/Feedback/Empty State
 */
export default function EmptyStateSizes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:lg _width:[100%]">
			<ICard
				element="section"
				heading="Recent activity"
				class="_width:[100%] _max-width:[20rem] _margin-inline:[auto]"
			>
				<IEmptyState size="sm" heading="No activity yet">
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
						default: () => "What your team does shows up here.",
					}}
				</IEmptyState>
			</ICard>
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
			<IEmptyState size="lg" heading="No projects yet">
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
					actions: () => <IButton size="lg" color="primary" label="Add project" />,
				}}
			</IEmptyState>
		</div>
	);
}
