import { nextTick, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IEmptyState from "../../empty-state/styled/IEmptyState.uf.tsx";
import IList from "../styled/IList.uf.tsx";
import { PEOPLE } from "./people";

/**
 * Reviewers people can remove. Focus goes to the same button in the next row, or in the previous one
 * after the last. With no rows left, an Empty State takes the list's place, and its heading takes
 * focus.
 *
 * @category Components/Data Display/List
 */
export default function ListRemoval() {
	const people = ref(PEOPLE.map(({ id, label, description }) => ({ id, label, description })));

	async function remove(id: string) {
		const index = people.value.findIndex((person) => person.id === id);
		people.value = people.value.filter((person) => person.id !== id);
		// Focus once the row has left the page.
		await nextTick();
		const buttons = document.querySelectorAll<HTMLElement>("#list-removal .list button");
		const next =
			buttons[Math.min(index, buttons.length - 1)] ??
			document.querySelector<HTMLElement>('#list-removal [data-slot="heading"]');
		next?.focus();
	}

	return (
		<section id="list-removal" aria-label="Reviewers" class="_width:[100%]">
			{people.value.length > 0 ? (
				<IList items={people.value} label="Reviewers" divided={true}>
					{{
						actions: ({ item }) => (
							<IButton
								size="sm"
								variant="outline"
								label="Remove"
								ariaLabel={`Remove ${item.label}`}
								onClick={() => remove(item.id)}
							/>
						),
					}}
				</IList>
			) : (
				<IEmptyState size="sm" heading="No reviewers yet" headingLevel={3}>
					{{ default: () => "People you add show up here." }}
				</IEmptyState>
			)}
		</section>
	);
}
