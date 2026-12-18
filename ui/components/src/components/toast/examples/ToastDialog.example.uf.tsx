import { ref } from "@uxfront/unframework";

import IButton from "../../button/styled/IButton.uf.tsx";

import "virtual:styleframe.css";
import IDialog from "../../dialog/styled/IDialog.uf.tsx";
import IToaster from "../styled/IToaster.uf.tsx";
import { toast } from "../toast";

// The dialog opens inside the embed's frame, so the example has a height of its own.
/**
 * A toast from inside a modal Dialog, which shows and is announced inside it, since the rest of the
 * page is inert, and moves back to the page once it closes.
 *
 * @category Components/Feedback/Toast
 */
export default function ToastDialog() {
	const open = ref(false);

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[24rem]">
			<IButton
				variant="outline"
				label="Edit profile"
				onClick={() => {
					open.value = true;
				}}
			/>
			<IDialog
				id="toast-edit-profile"
				title="Edit profile"
				open={open.value}
				onClose={() => {
					open.value = false;
				}}
			>
				{{
					default: () => <p class="_margin:[0]">Copy a link people can use to find you.</p>,
					actions: () => (
						<>
							<IButton
								variant="outline"
								label="Copy link"
								onClick={() => toast("Link copied", { type: "success" })}
							/>
							<IButton
								label="Done"
								onClick={() => {
									open.value = false;
								}}
							/>
						</>
					),
				}}
			</IDialog>
			<IToaster />
		</div>
	);
}
