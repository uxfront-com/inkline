import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";

const people = [
	{ name: "Ada Lovelace", initials: "AL", status: "online" },
	{ name: "Grace Hopper", initials: "GH", status: "away" },
	{ name: "Alan Turing", initials: "AT", status: "busy" },
	{ name: "Mary Jackson", initials: "MJ", status: "offline" },
] as const;

/**
 * The four statuses, each with a shape of its own and its word in the name.
 *
 * @category Components/Data Display/Avatar
 */
export default function AvatarStatus() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:md">
			{people.map((person) => (
				<IAvatar
					key={person.status}
					alt={person.name}
					initials={person.initials}
					status={person.status}
					size="lg"
				/>
			))}
		</div>
	);
}
