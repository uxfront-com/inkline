// A harness parent: an Inkline Button whose inline click handler raises one toast at once and three
// from `setTimeout`, as the `toast/ToastQueue` example does, with the styled Toaster.
import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IToaster from "../../../src/components/toast/styled/IToaster.uf.tsx";
import { toast } from "../../../src/components/toast/toast";

export default function QueueTimersCase() {
	return (
		<div>
			<IButton
				id="four"
				label="Show four in a row"
				onClick={() => {
					toast("Changes saved");
					setTimeout(() => toast("3 files uploaded"), 15);
					setTimeout(() => toast("Link copied"), 30);
					setTimeout(() => toast("Project shared"), 45);
				}}
			/>
			<IToaster />
		</div>
	);
}
