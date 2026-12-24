import "virtual:styleframe.css";
import IAlert from "../styled/IAlert.uf.tsx";

/**
 * One alert, there when the page loads, so it has no `announce`.
 *
 * @category Components/Feedback/Alert
 */
export default function AlertPlayground() {
	return (
		<IAlert type="success" heading="Payment received">
			Your plan is active.
		</IAlert>
	);
}
