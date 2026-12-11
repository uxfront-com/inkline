// A harness parent. Each `scenario` renders a different set:
//
// - `default`: a status message that says what's loading, in a size and a color of its own, with
//   a spinner that takes a class and a `data-slot` from its parent, and one whose class, `sized`,
//   the spec gives a `--spinner--size`.
// - `button`: a loading Button, which renders the Spinner.
import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import ISpinner from "../../../src/components/spinner/styled/ISpinner.uf.tsx";

export default function SpinnerCase({ scenario = "default" }: { scenario?: "default" | "button" }) {
	return (
		<>
			{scenario === "button" ? (
				<div>
					<IButton label="Save" loading={true} loadingLabel="Saving" />
				</div>
			) : (
				<p role="status" style="font-size: 20px; color: rgb(180, 30, 60)">
					<ISpinner class="custom" data-slot="spinner" /> Saving draft <ISpinner class="sized" />
				</p>
			)}
		</>
	);
}
