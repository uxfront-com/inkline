import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IAlert from "../styled/IAlert.uf.tsx";

/**
 * A message alone, one with a heading, and one with actions, which go under the message.
 *
 * @category Components/Feedback/Alert
 */
export default function AlertContent() {
	return (
		<div class="_display:flex _flex-direction:column _gap:sm">
			<IAlert>Invoices are sent on the first of the month.</IAlert>
			<IAlert type="success" heading="Payment received">
				Your plan is active.
			</IAlert>
			<IAlert type="warning" heading="Storage is almost full">
				{{
					default: () => "You've used 9.5 of your 10 GB.",
					actions: () => (
						<>
							<IButton size="sm" variant="outline" label="Upgrade" />
							<IButton size="sm" variant="ghost" label="See what's using it" />
						</>
					),
				}}
			</IAlert>
		</div>
	);
}
