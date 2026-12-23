import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";
import { ada, grace } from "./photos";

/**
 * An avatar beside a name, which screen readers skip, and one on its own, named by its `alt`.
 *
 * @category Components/Data Display/Avatar
 * @requires interactivity
 */
export default function AvatarNames() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xl _font-size:sm">
			<p class="_display:flex _align-items:center _gap:xs _margin:[0]">
				<IAvatar src={ada} initials="AL" />
				Ada Lovelace
			</p>
			<p class="_display:flex _align-items:center _gap:xs _margin:[0]">
				Assigned to
				<IAvatar src={grace} alt="Grace Hopper" initials="GH" />
			</p>
		</div>
	);
}
