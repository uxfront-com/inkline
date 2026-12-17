import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDialog from "../styled/IDialog.uf.tsx";

// The frame around an embed is as tall as its content, and the dialog opens inside it, so the example
// has a height of its own.
/**
 * A confirmation, as an alert dialog. Its least destructive action comes first, so it gets the focus.
 *
 * @category Components/Overlays/Dialog
 */
export default function DialogAlert() {
	const open = ref(false);

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[26rem]">
			<IButton
				color="error"
				variant="outline"
				label="Delete project"
				onClick={() => {
					open.value = true;
				}}
			/>
			<IDialog
				id="alert-delete-project"
				role="alertdialog"
				size="sm"
				title="Delete project?"
				description="This deletes the project and its 12 files for everyone. You can't undo it."
				open={open.value}
				onClose={() => {
					open.value = false;
				}}
			>
				{{
					actions: () => (
						<>
							<IButton
								variant="outline"
								label="Keep project"
								onClick={() => {
									open.value = false;
								}}
							/>
							<IButton
								color="error"
								label="Delete project"
								onClick={() => {
									open.value = false;
								}}
							/>
						</>
					),
				}}
			</IDialog>
		</div>
	);
}
