import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IAvatarGroup from "../styled/IAvatarGroup.uf.tsx";
import { linked } from "./people";

// Room below the groups, so a panel opens under its count in a small frame too.
/**
 * Faces that are links, at `md` and at `xs`, where they stop overlapping so each one is large enough to
 * press, and a group that draws its own link in the `person` slot, as your router's would be.
 *
 * @category Components/Data Display/Avatar Group
 * @requires interactivity
 */
export default function AvatarGroupLinks() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _column-gap:[2rem] _row-gap:[1rem] _padding-bottom:[13rem]">
			<IAvatarGroup label="Reviewers" people={linked} />
			<IAvatarGroup label="Watchers" people={linked} size="xs" />
			<IAvatarGroup label="Authors" people={linked} max={3}>
				{{
					person: (face) => (
						<a href={face.person.href}>
							<IAvatar
								alt={face.person.name}
								src={face.person.src}
								initials={face.person.initials}
							/>
						</a>
					),
				}}
			</IAvatarGroup>
		</div>
	);
}
