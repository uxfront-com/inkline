// The styled List, with a parent that notes what was pressed. `scenario` picks what it shows:
//
// - `links`: members whose rows are links, with a picture and two actions, and the second current. Its
//   list has attributes and listeners of the page's own.
// - `plain`: a ranking with only labels.
// - `buttons`: rows whose label is a button of the page's own, which makes its row the current one.
// - `router`: rows whose label is the page's own link, as a router's is.
// - `groups`: two lists, each named by a heading.
// - `slots`: every slot filled, with a control in the picture, the description and the detail.
// - `parts`: a list for each optional part, without it.
// - `long`: a row of 80-character words, with a picture and two actions.
import { ref } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IList from "../../../src/components/list/styled/IList.uf.tsx";
import { LONG, PEOPLE, SHOPPING } from "../people";

const FIRST = PEOPLE.slice(0, 1);
const NO_DESCRIPTION = FIRST.map(({ description: _, ...person }) => person);
const NO_META = FIRST.map(({ meta: _, ...person }) => person);
const NO_LINK = FIRST.map(({ href: _, ...person }) => person);

export default function ListCase({
	scenario = "links",
}: {
	scenario?: "links" | "plain" | "buttons" | "router" | "groups" | "slots" | "parts" | "long";
}) {
	const log = ref("");
	const open = ref("milk");

	function note(what: string, id: string) {
		log.value = `${what} ${id}`;
	}
	function show(id: string) {
		open.value = id;
		note("open", id);
	}

	return (
		<div>
			{scenario === "links" ? (
				<IList
					id="mine"
					class="wide"
					lang="en"
					items={PEOPLE}
					label="Members"
					current="alan"
					divided={true}
					size="lg"
				>
					{{
						media: ({ item }) => (
							<span aria-hidden="true" class="_display:block _width:[40px] _height:[40px]">
								{item.initials}
							</span>
						),
						actions: ({ item }) => (
							<>
								<button
									type="button"
									aria-label={`Message ${item.label}`}
									onClick={() => note("message", item.id)}
								>
									Message
								</button>
								<button
									type="button"
									aria-label={`Remove ${item.label}`}
									onClick={() => note("remove", item.id)}
								>
									Remove
								</button>
							</>
						),
					}}
				</IList>
			) : null}
			{scenario === "plain" ? <IList items={SHOPPING} label="Shopping" element="ol" /> : null}
			{scenario === "buttons" ? (
				<IList items={SHOPPING} label="Shopping" current={open.value}>
					{{
						labelContent: ({ item }) => (
							<button
								type="button"
								aria-current={item.id === open.value ? "true" : undefined}
								onClick={() => show(item.id)}
							>
								{item.label}
							</button>
						),
						actions: ({ item }) => (
							<button
								type="button"
								aria-label={`Remove ${item.label}`}
								onClick={() => note("remove", item.id)}
							>
								Remove
							</button>
						),
					}}
				</IList>
			) : null}
			{scenario === "router" ? (
				<IList items={SHOPPING} label="Shopping" current="bread">
					{{
						labelContent: ({ item }) => (
							<a
								href={`#/${item.id}`}
								data-router=""
								aria-current={item.id === "bread" ? "page" : undefined}
							>
								{item.label}
							</a>
						),
					}}
				</IList>
			) : null}
			{scenario === "groups" ? (
				<>
					<h2 id="today">Today</h2>
					<IList items={PEOPLE} ariaLabelledby="today" label="Not this" />
					<h2 id="before">Yesterday</h2>
					<IList items={SHOPPING} ariaLabelledby="before" />
				</>
			) : null}
			{scenario === "slots" ? (
				<IList items={FIRST} label="Members">
					{{
						media: ({ item }) => (
							<button type="button" id="in-media">
								{item.initials}
							</button>
						),
						labelContent: ({ item }) => <b>{`${item.label}, ${item.initials}`}</b>,
						description: ({ item }) => (
							<a href="#team" id="in-description">{`Team of ${item.id}`}</a>
						),
						meta: ({ item }) => (
							<button type="button" id="in-meta">
								{item.meta}
							</button>
						),
						actions: ({ item }) => (
							<button type="button" id="in-actions">{`Remove ${item.id}`}</button>
						),
					}}
				</IList>
			) : null}
			{scenario === "parts" ? (
				<>
					<IList id="no-media" items={FIRST} label="Without the picture">
						{{ actions: ({ item }) => <button type="button">{`Remove ${item.id}`}</button> }}
					</IList>
					<IList id="no-description" items={NO_DESCRIPTION} label="Without the description">
						{{
							media: ({ item }) => <span aria-hidden="true">{item.initials}</span>,
							actions: ({ item }) => <button type="button">{`Remove ${item.id}`}</button>,
						}}
					</IList>
					<IList id="no-meta" items={NO_META} label="Without the detail">
						{{
							media: ({ item }) => <span aria-hidden="true">{item.initials}</span>,
							actions: ({ item }) => <button type="button">{`Remove ${item.id}`}</button>,
						}}
					</IList>
					<IList id="no-actions" items={FIRST} label="Without the actions">
						{{ media: ({ item }) => <span aria-hidden="true">{item.initials}</span> }}
					</IList>
					<IList id="no-link" items={NO_LINK} label="Without the link">
						{{
							media: ({ item }) => <span aria-hidden="true">{item.initials}</span>,
							actions: ({ item }) => <button type="button">{`Remove ${item.id}`}</button>,
						}}
					</IList>
				</>
			) : null}
			{scenario === "long" ? (
				<IList items={LONG} label="Long">
					{{
						media: ({ item }) => (
							<svg viewBox="0 0 24 24" aria-hidden="true" data-picture={item.id}>
								<path d="M4 4h16v16H4z" />
							</svg>
						),
						actions: ({ item }) => (
							<>
								<IButton size="sm" iconOnly={true} label={`Message ${item.id}`}>
									{{ leading: () => <span aria-hidden="true">M</span> }}
								</IButton>
								<IButton size="sm" iconOnly={true} label={`Remove ${item.id}`}>
									{{ leading: () => <span aria-hidden="true">R</span> }}
								</IButton>
							</>
						),
					}}
				</IList>
			) : null}
			<output id="log">{log.value}</output>
		</div>
	);
}
