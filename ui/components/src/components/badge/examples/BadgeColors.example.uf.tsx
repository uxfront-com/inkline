import "virtual:styleframe.css";
import IBadge from "../styled/IBadge.uf.tsx";

/**
 * The seven colors, each with a word that says its status, so none relies on its color.
 *
 * @category Components/Feedback/Badge
 */
export default function BadgeColors() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			<IBadge color="primary" label="New" />
			<IBadge color="secondary" label="Pro" />
			<IBadge color="neutral" label="Draft" />
			<IBadge color="success" label="Paid" />
			<IBadge color="info" label="In review" />
			<IBadge color="warning" label="Due soon" />
			<IBadge color="error" label="Overdue" />
		</div>
	);
}
