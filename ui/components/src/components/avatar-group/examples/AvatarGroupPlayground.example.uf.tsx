import "virtual:styleframe.css";
import IAvatarGroup from "../styled/IAvatarGroup.uf.tsx";
import { initialed } from "./people";

// Room below the group, so its panel opens under the count in a small frame too.
/**
 * Eight people with their initials, so the color shows, and every other prop left to its default.
 *
 * @category Components/Data Display/Avatar Group
 */
export default function AvatarGroupPlayground() {
	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[12rem]">
			<IAvatarGroup label="Team" people={initialed} />
		</div>
	);
}
