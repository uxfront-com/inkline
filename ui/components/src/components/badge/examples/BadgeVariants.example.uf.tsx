import "virtual:styleframe.css";
import IBadge from "../styled/IBadge.uf.tsx";

/**
 * The four variants, from the most emphasis to the least.
 *
 * @category Components/Feedback/Badge
 */
export default function BadgeVariants() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			<IBadge color="success" variant="solid" label="Solid" />
			<IBadge color="success" variant="outline" label="Outline" />
			<IBadge color="success" variant="soft" label="Soft" />
			<IBadge color="success" variant="subtle" label="Subtle" />
		</div>
	);
}
