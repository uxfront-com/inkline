import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";
import { ada, broken } from "./photos";

/**
 * An `<img>` of your own in the `image` slot, and one that fails, which falls back the same way.
 *
 * @category Components/Data Display/Avatar
 * @requires interactivity
 */
export default function AvatarOwnImage() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:md">
			<IAvatar alt="Ada Lovelace" initials="AL" size="lg">
				{{
					image: () => <img alt="" referrerpolicy="no-referrer" fetchpriority="low" src={ada} />,
				}}
			</IAvatar>
			<IAvatar alt="Grace Hopper" initials="GH" size="lg">
				{{
					image: () => <img alt="" referrerpolicy="no-referrer" fetchpriority="low" src={broken} />,
				}}
			</IAvatar>
		</div>
	);
}
