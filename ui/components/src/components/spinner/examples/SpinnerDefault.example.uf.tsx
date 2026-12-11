import "virtual:styleframe.css";
import ISpinner from "../styled/ISpinner.uf.tsx";

/**
 * A spinner beside the text that says what's loading, in a status message. It takes its size and
 * color from that text.
 *
 * @category Components/Feedback/Spinner
 */
export default function SpinnerDefault() {
	return (
		<p role="status">
			<ISpinner /> Saving draft
		</p>
	);
}
