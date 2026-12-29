// The headless List, with a parent that changes its rows. `scenario` picks what it shows:
//
// - `links`: the rows of the styled case's `links`, so the two can be compared.
// - `plain`: a ranking with only labels.
// - `item`: each row's insides from the `item` slot.
// - `changing`: rows that change while people are in one. Each button does one change: Refetch hands
//   the list new objects for the same rows, Add puts a row before them, Move makes the last row
//   current, and Remove takes Alan's row away. Reach marks the list through its ref.
import { ref, useTemplateRef } from "@uxfront/unframework";

import IListBase from "../../../src/components/list/headless/IListBase.uf.tsx";
import { PEOPLE, SHOPPING } from "../people";

export default function ListBaseCase({
	scenario = "links",
}: {
	scenario?: "links" | "plain" | "item" | "changing";
}) {
	const people = ref(PEOPLE);
	const current = ref("ada");
	const copies = ref(0);
	const root = useTemplateRef<HTMLOListElement | HTMLUListElement>();

	function refetch() {
		people.value = people.value.map((person) => ({ ...person, meta: "Refetched" }));
	}
	function add() {
		people.value = [{ id: "new", label: "New", href: "#new", initials: "NN" }, ...people.value];
	}
	function remove() {
		people.value = people.value.filter(({ id }) => id !== "alan");
	}

	return (
		<div>
			{scenario === "links" ? (
				<IListBase items={PEOPLE} label="Members" current="alan">
					{{
						media: ({ item }) => (
							<span aria-hidden="true" class="_display:block _width:[40px] _height:[40px]">
								{item.initials}
							</span>
						),
						actions: ({ item }) => (
							<>
								<button type="button" aria-label={`Message ${item.label}`}>
									Message
								</button>
								<button type="button" aria-label={`Remove ${item.label}`}>
									Remove
								</button>
							</>
						),
					}}
				</IListBase>
			) : null}
			{scenario === "plain" ? <IListBase items={SHOPPING} label="Shopping" element="ol" /> : null}
			{scenario === "item" ? (
				<IListBase items={PEOPLE} label="Members">
					{{ item: ({ item }) => <b>{item.initials}</b> }}
				</IListBase>
			) : null}
			{scenario === "changing" ? (
				<>
					<IListBase
						ref={root}
						id="mine"
						class="mine"
						lang="en"
						data-page="members"
						items={people.value}
						label="Members"
						current={current.value}
						onCopy={() => {
							copies.value += 1;
						}}
					>
						{{
							actions: ({ item }) => (
								<>
									<button type="button" aria-label={`Message ${item.label}`}>
										Message
									</button>
									<button type="button" aria-label={`Remove ${item.label}`}>
										Remove
									</button>
								</>
							),
						}}
					</IListBase>
					<button type="button" onClick={refetch}>
						Refetch
					</button>
					<button type="button" onClick={add}>
						Add
					</button>
					<button
						type="button"
						onClick={() => {
							current.value = "grace";
						}}
					>
						Move
					</button>
					<button type="button" onClick={remove}>
						Remove
					</button>
					<button type="button" onClick={() => root.value?.classList.add("reached")}>
						Reach
					</button>
					<input aria-label="Search" />
					<output>{copies.value}</output>
				</>
			) : null}
		</div>
	);
}
