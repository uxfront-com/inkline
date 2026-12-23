import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IBadge from "../styled/IBadge.uf.tsx";

/**
 * Counts that say what they count: in a button, beside a heading's text, and capped at "99+".
 *
 * @category Components/Feedback/Badge
 */
export default function BadgeCount() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			<IButton variant="outline">
				Inbox{" "}
				<IBadge
					class="_vertical-align:middle"
					color="error"
					size="xs"
					label="3"
					accessibleLabel="3 unread messages"
				/>
			</IButton>
			<h2 class="_margin:[0] _font-size:lg _font-weight:semibold">
				Issues{" "}
				<IBadge
					class="_vertical-align:middle"
					variant="soft"
					label="12"
					accessibleLabel="12 open"
				/>
			</h2>
			<IButton variant="outline">
				Chat{" "}
				<IBadge
					class="_vertical-align:middle"
					color="error"
					size="xs"
					label="99+"
					accessibleLabel="99+ unread messages"
				/>
			</IButton>
		</div>
	);
}
