import "virtual:styleframe.css";
import ITag from "../styled/ITag.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/**
 * The five sizes, each a removable tag. Each is as tall as the Select's tag of the same size.
 *
 * @category Components/Data Display/Tag
 */
export default function TagSizes() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			{sizes.map((size) => (
				<ITag key={size} size={size} label={`Size ${size}`} removable={true} />
			))}
		</div>
	);
}
