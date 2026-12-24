import "virtual:styleframe.css";
import IAlert from "../styled/IAlert.uf.tsx";

/**
 * An alert of each type, each with its own icon shape, and its type said before the text.
 *
 * @category Components/Feedback/Alert
 */
export default function AlertTypes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:sm">
			<IAlert heading="A new version is ready">Reload the page to get it.</IAlert>
			<IAlert type="success" heading="Payment received">
				Your plan is active.
			</IAlert>
			<IAlert type="warning" heading="Storage is almost full">
				You've used 9.5 of your 10 GB.
			</IAlert>
			<IAlert type="error" heading="Payment failed">
				Your bank declined the card. Try another one.
			</IAlert>
		</div>
	);
}
