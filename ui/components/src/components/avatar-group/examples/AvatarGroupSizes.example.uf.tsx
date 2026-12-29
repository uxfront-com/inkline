import "virtual:styleframe.css";
import IAvatarGroup from "../styled/IAvatarGroup.uf.tsx";
import { team } from "./people";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/**
 * The five sizes, from `xs` to `xl`. Each face reaches over the next by a quarter of its size.
 *
 * @category Components/Data Display/Avatar Group
 * @requires interactivity
 */
export default function AvatarGroupSizes() {
	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:md">
			{sizes.map((size) => (
				<IAvatarGroup key={size} label={`Team, ${size}`} people={team} size={size} />
			))}
		</div>
	);
}
