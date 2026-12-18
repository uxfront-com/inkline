import IButton from "../../button/styled/IButton.uf.tsx";

import "virtual:styleframe.css";
import IToaster from "../styled/IToaster.uf.tsx";
import { toast } from "../toast";

// Close enough together that a screen reader is still reading the first as the next arrives.
/**
 * Four toasts in quick succession: three show, and the fourth waits its turn, each announced in order
 * as it shows.
 *
 * @category Components/Feedback/Toast
 */
export default function ToastQueue() {
	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[20rem]">
			<IButton
				label="Show four in a row"
				onClick={() => {
					toast("Changes saved");
					setTimeout(() => toast("3 files uploaded"), 150);
					setTimeout(() => toast("Link copied"), 300);
					setTimeout(() => toast("Project shared"), 450);
				}}
			/>
			<IToaster />
		</div>
	);
}
