import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";

/**
 * One avatar with its name and initials and no photo, so the color shows, and every other prop left to its default.
 *
 * @category Components/Data Display/Avatar
 */
export default function AvatarPlayground() {
	return (
		<div class="_display:flex _justify-content:center">
			<IAvatar alt="Ada Lovelace" initials="AL" />
		</div>
	);
}
