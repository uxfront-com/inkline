import { ref } from "@uxfront/unframework";

import IButton from "../../button/styled/IButton.uf.tsx";

import "virtual:styleframe.css";
import IToaster from "../styled/IToaster.uf.tsx";
import { toast } from "../toast";

/**
 * A Save button that confirms with a toast, while the page keeps saying when it last saved, so the
 * toast can close on its own.
 *
 * @category Components/Feedback/Toast
 */
export default function ToastSaved() {
	const saved = ref("");

	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-items:center _gap:sm _min-height:[14rem]">
			<IButton
				label="Save"
				onClick={() => {
					saved.value = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
					toast("Changes saved", { type: "success" });
				}}
			/>
			<p class="_margin:[0] _font-size:sm">
				{saved.value ? `Last saved at ${saved.value}` : "Not saved yet"}
			</p>
			<IToaster />
		</div>
	);
}
