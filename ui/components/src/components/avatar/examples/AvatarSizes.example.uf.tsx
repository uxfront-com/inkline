import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/**
 * The five sizes. The initials and the dot grow with the box.
 *
 * @category Components/Data Display/Avatar
 */
export default function AvatarSizes() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:md">
			{sizes.map((size) => (
				<IAvatar key={size} size={size} alt="Ada Lovelace" initials="AL" status="online" />
			))}
		</div>
	);
}
