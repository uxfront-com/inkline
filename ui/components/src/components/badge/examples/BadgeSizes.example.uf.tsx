import "virtual:styleframe.css";
import IBadge from "../styled/IBadge.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/**
 * The five sizes, from `xs` to `xl`.
 *
 * @category Components/Feedback/Badge
 */
export default function BadgeSizes() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			{sizes.map((size) => (
				<IBadge key={size} size={size} label="New" />
			))}
		</div>
	);
}
