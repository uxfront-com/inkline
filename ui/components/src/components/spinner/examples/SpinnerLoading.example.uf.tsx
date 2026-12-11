import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ISpinner from "../styled/ISpinner.uf.tsx";

// Astro runs no client code, so there the button checks nothing and the message stays empty.
/**
 * A spinner in a status message, which says what's loading. The button stays focusable while it
 * checks, and the message, always in the page, says how it went after two seconds.
 *
 * @category Components/Feedback/Spinner
 */
export default function SpinnerLoading() {
	const checking = ref(false);
	const status = ref("");

	function check() {
		checking.value = true;
		status.value = "Checking for updates";
		setTimeout(() => {
			checking.value = false;
			status.value = "You're up to date";
		}, 2000);
	}

	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			<IButton
				variant="outline"
				label="Check for updates"
				disabled={checking.value}
				focusableWhenDisabled={true}
				onClick={check}
			/>
			{/* Always in the page, and wide enough for every message, so nothing moves. */}
			<p role="status" class="_color:text-weak _font-size:sm _min-width:[11rem]">
				{checking.value ? <ISpinner /> : null} {status.value}
			</p>
		</div>
	);
}
