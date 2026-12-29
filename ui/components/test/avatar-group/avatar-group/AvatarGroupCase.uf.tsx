// A harness parent. `faces` and `links` hold eight people, five of them shown, and in `links` each one
// is a link. `plain`, `href`, `total`, `one` and `few` change what the count is and says. `looks` sets
// every face's look, and one person's color. `slot` draws each face as a link of the page's own, and
// `slot-xs` as a button at `xs`, where `mixed` has one link and four plain faces. `named` takes its
// name from a heading and its words in German, `rest` attributes for the root, and `card` the color of
// the card it's on. `sizes` has a group of each size with links and one without, and `markup` the
// recipe on avatars of the page's own. `live` has a button for each change to its people.
import { ref } from "@uxfront/unframework";
import { avatarGroupRecipe } from "virtual:styleframe";

import IAvatarGroup from "../../../src/components/avatar-group/styled/IAvatarGroup.uf.tsx";
import type { AvatarGroupPerson } from "../../../src/components/avatar-group/types.ts";
import IAvatar from "../../../src/components/avatar/styled/IAvatar.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

const faces: Array<AvatarGroupPerson> = [
	{ value: "ada", name: "Ada Lovelace", initials: "AL", status: "away" },
	{
		value: "grace",
		name: "Grace Hopper",
		initials: "GH",
		status: "busy",
		statusLabel: "In a call",
	},
	{ value: "alan", name: "Alan Turing", initials: "AT" },
	{ value: "katherine", name: "Katherine Johnson", initials: "KJ" },
	{ value: "edsger", name: "Edsger Dijkstra", initials: "ED" },
	{ value: "margaret", name: "Margaret Hamilton", initials: "MH" },
	{ value: "linus", name: "Linus Torvalds", initials: "LT" },
	{ value: "mary", name: "Mary Jackson", initials: "MJ" },
];
const links = faces.map((person) => ({ ...person, href: `#${person.value}` }));
const mixed = [...links.slice(0, 1), ...faces.slice(1)];
const colored: Array<AvatarGroupPerson> = faces
	.slice(0, 4)
	.map((person, index) => (index === 0 ? { ...person, color: "dark" } : person));

export default function AvatarGroupCase({
	scenario = "faces",
	max = 5,
	total,
}: {
	scenario?:
		| "faces"
		| "links"
		| "plain"
		| "href"
		| "total"
		| "one"
		| "few"
		| "looks"
		| "slot"
		| "slot-xs"
		| "mixed"
		| "named"
		| "unnamed"
		| "rest"
		| "card"
		| "sizes"
		| "markup"
		| "live";
	max?: number;
	total?: number;
}) {
	const people = ref(links);

	function leave(value: string) {
		people.value = people.value.filter((person) => person.value !== value);
	}

	return (
		<div>
			{scenario === "faces" ? <IAvatarGroup label="Team" people={faces} /> : null}
			{scenario === "links" ? <IAvatarGroup label="Team" people={links} /> : null}
			{scenario === "plain" ? <IAvatarGroup label="Team" people={faces} plain={true} /> : null}
			{scenario === "href" ? (
				<IAvatarGroup label="Team" people={links} total={248} countHref="#everyone" plain={true} />
			) : null}
			{scenario === "total" ? <IAvatarGroup label="Team" people={links} total={248} /> : null}
			{scenario === "one" ? <IAvatarGroup label="Team" people={faces} max={7} /> : null}
			{scenario === "few" ? <IAvatarGroup label="Team" people={faces.slice(0, 5)} /> : null}
			{scenario === "looks" ? (
				<IAvatarGroup
					label="Teams"
					people={colored}
					max={3}
					size="lg"
					shape="square"
					color="primary"
					variant="solid"
				/>
			) : null}
			{scenario === "slot" ? (
				<IAvatarGroup label="Team" people={links}>
					{{
						person: (face) => (
							<a class="mine" href={`#mine-${face.person.value}`}>
								<IAvatar alt={face.person.name} initials={face.person.initials} />
							</a>
						),
					}}
				</IAvatarGroup>
			) : null}
			{scenario === "slot-xs" ? (
				<IAvatarGroup label="Team" people={faces} size="xs">
					{{
						person: (face) => (
							<button type="button" class="mine">
								<IAvatar alt={face.person.name} initials={face.person.initials} size="xs" />
							</button>
						),
					}}
				</IAvatarGroup>
			) : null}
			{scenario === "mixed" ? <IAvatarGroup label="Team" people={mixed} size="xs" /> : null}
			{scenario === "named" ? (
				<div>
					<h2 id="people">Mitwirkende</h2>
					<p id="hint">Diese Woche</p>
					<IAvatarGroup
						ariaLabelledby="people"
						ariaDescribedby="hint"
						people={faces}
						total={20}
						personLabel="+{count} weitere Person"
						peopleLabel="+{count} weitere Personen"
						restLabel="und {count} weitere"
						closeLabel="Schließen"
					/>
				</div>
			) : null}
			{scenario === "unnamed" ? <IAvatarGroup people={faces} /> : null}
			{scenario === "rest" ? (
				<IAvatarGroup id="mine" class="extra" title="Everyone here" label="Team" people={faces} />
			) : null}
			{scenario === "card" ? (
				<div style={{ "--avatar-group--ring--color": "rgb(1, 2, 3)" }}>
					<IAvatarGroup label="Team" people={faces} />
				</div>
			) : null}
			{scenario === "sizes" ? (
				<div style={{ display: "grid", gap: "16px" }}>
					{sizes.map((size) => (
						<div key={size} style={{ display: "grid", gap: "16px", justifyItems: "start" }}>
							<IAvatarGroup label={`Links, ${size}`} people={links} size={size} />
							<IAvatarGroup label={`Faces, ${size}`} people={faces} size={size} />
						</div>
					))}
				</div>
			) : null}
			{scenario === "markup" ? (
				<div class={avatarGroupRecipe({ size: "md" })}>
					<IAvatar alt="Ada Lovelace" initials="AL" />
					<span class="avatar" style={{ width: "40px", height: "40px" }}>
						GH
					</span>
					<span class="avatar" style={{ width: "40px", height: "40px" }}>
						AT
					</span>
				</div>
			) : null}
			{scenario === "live" ? (
				<div>
					<IAvatarGroup label="Team" people={people.value} max={max} total={total} />
					<button type="button" id="after">
						Invite
					</button>
					{links.map((person) => (
						<button
							key={person.value}
							type="button"
							id={`leave-${person.value}`}
							onClick={() => leave(person.value)}
						>
							{`${person.name} leaves`}
						</button>
					))}
					<button
						type="button"
						id="three"
						onClick={() => {
							people.value = links.slice(0, 3);
						}}
					>
						Three stay
					</button>
					<button
						type="button"
						id="join"
						onClick={() => {
							people.value = [
								{ value: "tim", name: "Tim Berners-Lee", href: "#tim" },
								...people.value,
							];
						}}
					>
						Tim joins
					</button>
					<button
						type="button"
						id="turn"
						onClick={() => {
							people.value = [...people.value.slice(1), ...people.value.slice(0, 1)];
						}}
					>
						The first moves to the end
					</button>
					<button
						type="button"
						id="clear"
						onClick={() => {
							people.value = [];
						}}
					>
						Everyone leaves
					</button>
				</div>
			) : null}
		</div>
	);
}
