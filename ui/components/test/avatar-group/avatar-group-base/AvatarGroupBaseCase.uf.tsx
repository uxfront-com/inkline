// A harness parent for the headless avatar group, with no recipe. `default` holds four people, two of
// them shown, and one the app hasn't loaded. `photo` has a person with a photo, `bare` no size and
// nobody hidden, and `popup` a panel of the page's own.
import IAvatarGroupBase from "../../../src/components/avatar-group/headless/IAvatarGroupBase.uf.tsx";
import type { AvatarGroupPerson } from "../../../src/components/avatar-group/types.ts";

// It can't be read, so the test asks no server for it.
const PHOTO = "data:image/png;base64,AAAA";

const people: Array<AvatarGroupPerson> = [
	{ value: "ada", name: "Ada Lovelace", initials: "AL", href: "#ada" },
	{ value: "grace", name: "Grace Hopper", initials: "GH", status: "busy" },
	{ value: "alan", name: "Alan Turing", initials: "AT", href: "#alan" },
	{ value: "mary", name: "Mary Jackson", initials: "MJ" },
];
const photo = people
	.slice(0, 1)
	.map((person) => ({ ...person, src: PHOTO, srcset: `${PHOTO} 2x` }));

export default function AvatarGroupBaseCase({
	scenario = "default",
}: {
	scenario?: "default" | "photo" | "bare" | "popup";
}) {
	return (
		<div>
			{scenario === "default" ? (
				<IAvatarGroupBase class="mine" label="Team" people={people} max={2} total={5} size="lg" />
			) : null}
			{scenario === "photo" ? <IAvatarGroupBase label="Team" people={photo} /> : null}
			{scenario === "bare" ? <IAvatarGroupBase label="Team" people={people} /> : null}
			{scenario === "popup" ? (
				<IAvatarGroupBase label="Team" people={people} max={2} total={5}>
					{{
						popup: (popup) => (
							<div
								class="my-panel"
								id={popup.id}
								popover="auto"
								role="dialog"
								aria-label="Hidden people"
							>
								Alan Turing and two more
							</div>
						),
					}}
				</IAvatarGroupBase>
			) : null}
		</div>
	);
}
