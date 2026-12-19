import IButton from "../../button/styled/IButton.uf.tsx";

import "virtual:styleframe.css";
import IToaster from "../styled/IToaster.uf.tsx";
import { toast } from "../toast";

/**
 * A toast of each type, each with its own icon shape, and its type said before the message.
 *
 * @category Components/Feedback/Toast
 */
export default function ToastTypes() {
	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-items:center _gap:xs _min-height:[20rem]">
			<IButton variant="outline" label="info" onClick={() => toast("A new version is ready")} />
			<IButton
				variant="outline"
				label="success"
				onClick={() => toast("Changes saved", { type: "success" })}
			/>
			<IButton
				variant="outline"
				label="warning"
				onClick={() => toast("Storage is almost full", { type: "warning" })}
			/>
			<IButton
				variant="outline"
				label="error"
				onClick={() => toast("Couldn't sync, retrying", { type: "error" })}
			/>
			<IToaster />
		</div>
	);
}
