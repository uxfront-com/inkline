import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

/**
 * An Input with `type="textarea"`, which still renders a `<textarea>` with the Input's styles.
 * `ITextarea` supersedes it, with rows, a count and growing with its text.
 *
 * @category Components/Forms/Input
 */
export default function InputTextarea() {
	return (
		<div>
			<IInput size="md" name="bio" type="textarea" placeholder="Tell us about yourself" />
		</div>
	);
}
