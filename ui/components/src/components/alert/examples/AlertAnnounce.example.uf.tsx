import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IAlert from "../styled/IAlert.uf.tsx";

/**
 * An alert that was there when the page loaded, which says nothing, and two buttons that show a
 * polite one and an urgent one. Each press makes a new alert, by its key, since changing one that's
 * showing isn't announced.
 *
 * @category Components/Feedback/Alert
 */
export default function AlertAnnounce() {
	// The alert of each kind that shows, by its number, or none.
	const updates = ref<Array<number>>([]);
	const outages = ref<Array<number>>([]);

	return (
		<div class="_display:flex _flex-direction:column _gap:sm">
			<IAlert>We're down for maintenance on Sunday, from 2 to 4 AM.</IAlert>
			<div class="_display:flex _flex-wrap:wrap _gap:xs">
				<IButton
					variant="outline"
					label="Check for updates"
					onClick={() => {
						updates.value = [(updates.value[0] ?? 0) + 1];
					}}
				/>
				<IButton
					variant="outline"
					label="Lose the connection"
					onClick={() => {
						outages.value = [(outages.value[0] ?? 0) + 1];
					}}
				/>
			</div>
			{updates.value.map((update) => (
				<IAlert key={update} announce="polite" heading="A new version is ready">
					Reload the page to get it.
				</IAlert>
			))}
			{outages.value.map((outage) => (
				<IAlert key={outage} type="error" announce="assertive" heading="You're offline">
					Changes you make now won't be saved.
				</IAlert>
			))}
		</div>
	);
}
