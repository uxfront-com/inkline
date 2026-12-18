import IButton from "../../button/styled/IButton.uf.tsx";

import "virtual:styleframe.css";
import IToaster from "../styled/IToaster.uf.tsx";
import { toast } from "../toast";

// The stack sits in the corner of the embed's frame, so the example has a height of its own.
/**
 * A button that shows a success toast, and the Toaster with every prop left to its default.
 *
 * @category Components/Feedback/Toast
 */
export default function ToastPlayground() {
	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[14rem]">
			<IButton
				label="Show toast"
				onClick={() => {
					toast("Changes saved", { type: "success" });
				}}
			/>
			<IToaster />
		</div>
	);
}
