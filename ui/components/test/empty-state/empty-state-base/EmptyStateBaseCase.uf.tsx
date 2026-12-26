// A harness parent. `full` is an empty state with every part and attributes of the page's own, `bare`
// has only a heading, `text` a heading and a text, and `levels` a heading at each level. `announced` is
// there from the start with `announce`, and `empty` has no words in its heading. In `later`, Search
// makes a new one each time, by its key, quiet or announced as `kind` says, Rename changes its heading
// and Clear takes it away.
import { defineEmits, ref, useTemplateRef } from "@uxfront/unframework";

import IEmptyStateBase from "../../../src/components/empty-state/headless/IEmptyStateBase.uf.tsx";

export default function EmptyStateBaseCase({
	scenario = "full",
	kind = "polite",
}: {
	scenario?: "full" | "bare" | "text" | "levels" | "announced" | "empty" | "later";
	kind?: "polite" | "quiet";
}) {
	const emit = defineEmits<{ copy: [] }>();
	const searches = ref<Array<{ id: number }>>([]);
	const heading = ref("No projects match");
	const root = useTemplateRef<HTMLDivElement>();

	return (
		<div>
			{scenario === "full" ? (
				<>
					<button type="button" onClick={() => root.value?.classList.add("reached")}>
						Reach
					</button>
					<IEmptyStateBase
						ref={root}
						id="mine"
						class="mine"
						lang="en"
						heading="No projects yet"
						headingLevel={2}
						onCopy={() => emit("copy")}
					>
						{{
							media: () => <img src="data:," alt="A folder" />,
							default: () => <p>Projects hold your team's work.</p>,
							actions: () => <button type="button">Add project</button>,
						}}
					</IEmptyStateBase>
				</>
			) : null}
			{scenario === "bare" ? <IEmptyStateBase heading="No projects yet" /> : null}
			{scenario === "text" ? (
				<IEmptyStateBase heading="No projects yet">Projects hold your team's work.</IEmptyStateBase>
			) : null}
			{scenario === "levels" ? (
				<>
					<IEmptyStateBase heading="Level 2" headingLevel={2} />
					<IEmptyStateBase heading="Level 3" headingLevel={3} />
					<IEmptyStateBase heading="Level 4" headingLevel={4} />
					<IEmptyStateBase heading="Level 5" headingLevel={5} />
					<IEmptyStateBase heading="Level 6" headingLevel={6} />
				</>
			) : null}
			{scenario === "announced" ? (
				<IEmptyStateBase heading="No projects match" announce="polite">
					Check the spelling.
				</IEmptyStateBase>
			) : null}
			{scenario === "empty" ? <IEmptyStateBase heading=" " announce="polite" /> : null}
			{scenario === "later" ? (
				<>
					<button
						type="button"
						onClick={() => {
							searches.value = [{ id: (searches.value[0]?.id ?? 0) + 1 }];
						}}
					>
						Search
					</button>
					<button
						type="button"
						onClick={() => {
							heading.value = "No people match";
						}}
					>
						Rename
					</button>
					<button
						type="button"
						onClick={() => {
							searches.value = [];
						}}
					>
						Clear
					</button>
				</>
			) : null}
			{searches.value.map((search) => (
				<IEmptyStateBase
					key={search.id}
					heading={heading.value}
					announce={kind === "polite" ? "polite" : undefined}
				>
					{{
						default: () => <p>Check the spelling.</p>,
						actions: () => <button type="button">Clear search</button>,
					}}
				</IEmptyStateBase>
			))}
		</div>
	);
}
