import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";
import { ada, broken } from "./photos";

/**
 * A photo, one that fails, initials, and the icon.
 *
 * @category Components/Data Display/Avatar
 * @requires interactivity
 */
export default function AvatarFallback() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:md">
			<IAvatar src={ada} alt="Ada Lovelace" initials="AL" size="lg" />
			<IAvatar src={broken} alt="Grace Hopper" initials="GH" size="lg" />
			<IAvatar alt="Alan Turing" initials="AT" size="lg" />
			<IAvatar alt="Guest" size="lg" />
		</div>
	);
}
