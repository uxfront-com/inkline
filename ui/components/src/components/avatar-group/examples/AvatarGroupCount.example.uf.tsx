import "virtual:styleframe.css";
import IAvatarGroup from "../styled/IAvatarGroup.uf.tsx";
import { linked, team } from "./people";

// Room below the groups, so a panel opens under its count in a small frame too.
/**
 * Eight people with a "+3" that opens the hidden names, a company of 248 with only 8 people loaded,
 * and a count that links to a page with everyone.
 *
 * @category Components/Data Display/Avatar Group
 * @requires interactivity
 */
export default function AvatarGroupCount() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _column-gap:[2rem] _row-gap:[1rem] _padding-bottom:[13rem]">
			<IAvatarGroup label="Team" people={linked} />
			<IAvatarGroup label="Company" people={team} total={248} />
			<IAvatarGroup label="Followers" people={team} total={248} countHref="#followers" />
		</div>
	);
}
