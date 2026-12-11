// A harness parent: a status message that says what's loading, in a size and a color of its own,
// with a headless spinner that takes a class and a `data-slot` from its parent, as the Button's
// does.
import ISpinnerBase from "../../../src/components/spinner/headless/ISpinnerBase.uf.tsx";

export default function SpinnerBaseCase() {
	return (
		<p role="status" style="font-size: 20px; color: rgb(180, 30, 60)">
			<ISpinnerBase class="custom" data-slot="spinner" /> Saving draft
		</p>
	);
}
