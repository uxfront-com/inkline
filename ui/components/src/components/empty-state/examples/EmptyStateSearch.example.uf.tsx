import { computed, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IEmptyState from "../styled/IEmptyState.uf.tsx";
import { PICTURES } from "./pictures";

const PROJECTS = ["Website redesign", "Spring campaign", "Mobile app", "Annual report"];

/**
 * A search that starts with results. The count says how many a search finds, and the empty state says
 * when it finds none, so each search is heard once. Each one that finds nothing makes a new empty
 * state, by its key, since one that's already showing says nothing.
 *
 * @category Components/Feedback/Empty State
 */
export default function EmptyStateSearch() {
	const query = ref("");
	const search = ref({ words: "", number: 0 });
	const results = computed(() => {
		const wanted = search.value.words.toLowerCase();
		return PROJECTS.filter((project) => project.toLowerCase().includes(wanted));
	});
	// The search that found nothing, by its number, or none.
	const misses = computed(() => (results.value.length > 0 ? [] : [{ id: search.value.number }]));
	const count = computed(() => {
		const found = results.value.length;
		return found === 0 ? "" : found === 1 ? "1 project" : `${found} projects`;
	});

	function run() {
		search.value = { words: query.value.trim(), number: search.value.number + 1 };
	}

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[100%] _max-width:[36rem] _margin-inline:[auto]">
			<form
				role="search"
				class="_display:flex _align-items:[flex-end] _gap:xs"
				onSubmit={(event: SubmitEvent) => {
					event.preventDefault();
					run();
				}}
			>
				<IField
					id="empty-state-search"
					label="Search projects"
					class="_flex-grow:[1] _min-width:[0]"
				>
					{{
						default: (control) => (
							<IInput
								id={control.id}
								ariaDescribedby={control.ariaDescribedby}
								ariaInvalid={control.ariaInvalid}
								required={control.required}
								disabled={control.disabled}
								size={control.size}
								type="search"
								autocomplete="off"
								v-model:value={query.value}
							/>
						),
					}}
				</IField>
				<IButton type="submit" variant="outline" label="Search" />
			</form>
			{/* There from the start, so screen readers hear it change, and empty when nothing matches. */}
			<p role="status" class="_margin:0 _font-size:sm">
				{count.value}
			</p>
			{results.value.length > 0 ? (
				<ul class="_margin:0 _padding-inline-start:[1.25rem]">
					{results.value.map((project) => (
						<li key={project}>{project}</li>
					))}
				</ul>
			) : null}
			{misses.value.map((miss) => (
				<IEmptyState
					key={miss.id}
					heading={`No projects match “${search.value.words}”`}
					announce="polite"
				>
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
						actions: () => (
							<IButton
								size="sm"
								variant="outline"
								label="Clear search"
								onClick={() => {
									// The button goes with the empty state, so focus goes back to the field first.
									document.getElementById("empty-state-search")?.focus();
									query.value = "";
									run();
								}}
							/>
						),
					}}
				</IEmptyState>
			))}
		</div>
	);
}
