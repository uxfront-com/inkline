import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";
import { ada } from "./photos";

/**
 * One avatar with a photo, its name and the initials under it, and every other prop left to its default.
 *
 * @category Components/Data Display/Avatar
 * @requires interactivity
 */
export default function AvatarPlayground() {
	return (
		<div class="_display:flex _justify-content:center">
			<IAvatar src={ada} alt="Ada Lovelace" initials="AL" />
		</div>
	);
}
