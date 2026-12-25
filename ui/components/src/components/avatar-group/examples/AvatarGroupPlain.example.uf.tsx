import "virtual:styleframe.css";
import IAvatarGroup from "../styled/IAvatarGroup.uf.tsx";
import { team } from "./people";

/**
 * A plain count in a link to the team's page, which has everyone's names.
 *
 * @category Components/Data Display/Avatar Group
 * @requires interactivity
 */
export default function AvatarGroupPlain() {
	return (
		<div class="_display:flex _justify-content:center">
			<a
				href="#design-team"
				class="_display:inline-flex _flex-wrap:wrap _align-items:center _gap:sm _padding:sm _border-radius:md _color:text _font-weight:medium"
			>
				Design team
				<IAvatarGroup label="Members" people={team} max={4} size="sm" plain={true} />
			</a>
		</div>
	);
}
