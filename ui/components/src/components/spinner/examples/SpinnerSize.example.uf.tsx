import "virtual:styleframe.css";
import ISpinner from "../styled/ISpinner.uf.tsx";

// The last spinner is `2rem` from its font size, since it's `1em` wide and no utility sets
// `--spinner--size`.
/**
 * Spinners that take their size and color from the text around them: in small, muted text, in
 * large, strong text, and on their own, at `2rem` in the primary color.
 *
 * @category Components/Feedback/Spinner
 */
export default function SpinnerSize() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:lg">
			<p class="_color:text-weak _font-size:sm">
				<ISpinner /> Saving draft
			</p>
			<p class="_color:text _font-size:xl _font-weight:semibold">
				<ISpinner /> Loading results
			</p>
			<ISpinner class="_color:primary _font-size:[2rem]" />
		</div>
	);
}
