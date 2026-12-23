import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IAlert from "../styled/IAlert.uf.tsx";

/**
 * Closing the alert removes it, and the example moves focus to what comes next, the heading of the
 * section under it. A button brings the alert back, to try it
 * again, and hands focus to that heading too, since it leaves the page itself.
 *
 * @category Components/Feedback/Alert
 */
export default function AlertClose() {
	const open = ref(true);

	return (
		<div class="_display:flex _flex-direction:column _gap:sm">
			{open.value ? (
				<IAlert
					type="warning"
					heading="Storage is almost full"
					closable={true}
					closeLabel="Close storage warning"
					onClose={() => {
						open.value = false;
						document.getElementById("alert-close-files")?.focus();
					}}
				>
					You've used 9.5 of your 10 GB.
				</IAlert>
			) : null}
			<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:[space-between] _gap:sm _min-height:[2rem]">
				<h3
					id="alert-close-files"
					tabindex="-1"
					class="_margin:[0] _font-size:md _font-weight:semibold"
				>
					Files
				</h3>
				{open.value ? null : (
					<IButton
						size="sm"
						variant="outline"
						label="Show the alert again"
						onClick={() => {
							open.value = true;
							document.getElementById("alert-close-files")?.focus();
						}}
					/>
				)}
			</div>
		</div>
	);
}
