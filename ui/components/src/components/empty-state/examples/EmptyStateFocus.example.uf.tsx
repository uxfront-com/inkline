import { nextTick, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ILink from "../../link/styled/ILink.uf.tsx";
import IEmptyState from "../styled/IEmptyState.uf.tsx";
import { PICTURES } from "./pictures";

/**
 * A list that starts empty, where focus follows what people do. "Add project" takes the empty state
 * away, so focus goes to the new project. Deleting the last one brings it back, so focus goes to its
 * heading, which reads it, and it needs no `announce`. With projects left, focus goes to the list's
 * own heading.
 *
 * @category Components/Feedback/Empty State
 */
export default function EmptyStateFocus() {
	const projects = ref<Array<number>>([]);
	const added = ref(0);

	async function add() {
		added.value += 1;
		projects.value = [...projects.value, added.value];
		// Focus once the project is in the page.
		await nextTick();
		document.querySelector<HTMLElement>("#empty-state-projects li:last-child a")?.focus();
	}
	async function remove(project: number) {
		projects.value = projects.value.filter((other) => other !== project);
		await nextTick();
		// The empty state's heading or the list's, whichever is there now.
		document.querySelector<HTMLElement>("#empty-state-projects h3")?.focus();
	}

	return (
		<section
			id="empty-state-projects"
			aria-label="Projects"
			class="_width:[100%] _max-width:[36rem] _margin-inline:[auto]"
		>
			{projects.value.length === 0 ? (
				<IEmptyState heading="No projects yet" headingLevel={3}>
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
						actions: () => <IButton color="primary" label="Add project" onClick={add} />,
					}}
				</IEmptyState>
			) : (
				<div class="_display:flex _flex-direction:column _gap:md">
					<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:[space-between] _gap:sm">
						<h3 tabindex="-1" class="_margin:0 _font-size:md _font-weight:semibold">
							Your projects
						</h3>
						<IButton size="sm" variant="outline" label="Add project" onClick={add} />
					</div>
					<ul class="_display:flex _flex-direction:column _gap:sm _margin:0 _padding:[0] _list-style-type:none">
						{projects.value.map((project) => (
							<li
								key={project}
								id={`empty-state-project-${project}`}
								class="_display:flex _align-items:center _justify-content:[space-between] _gap:sm"
							>
								<ILink variant="standalone" href={`#empty-state-project-${project}`}>
									{`Project ${project}`}
								</ILink>
								<IButton
									size="sm"
									variant="ghost"
									label="Delete"
									ariaLabel={`Delete Project ${project}`}
									onClick={() => remove(project)}
								/>
							</li>
						))}
					</ul>
				</div>
			)}
		</section>
	);
}
