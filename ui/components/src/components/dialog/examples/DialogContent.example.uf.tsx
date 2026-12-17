import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IDialog from "../styled/IDialog.uf.tsx";

// The frame around an embed is as tall as its content, and the dialog opens inside it, so the example
// has a height of its own.
/**
 * A dialog with a description, a form with two Inputs, and the actions Cancel and Save changes.
 *
 * @category Components/Overlays/Dialog
 */
export default function DialogContent() {
	const open = ref(false);
	const name = ref("Ada Lovelace");
	const email = ref("ada@example.com");

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[26rem]">
			<IButton
				variant="outline"
				label="Edit profile"
				onClick={() => {
					open.value = true;
				}}
			/>
			<IDialog
				id="content-profile"
				title="Edit profile"
				description="Your name and email address, as other people see them."
				open={open.value}
				onClose={() => {
					open.value = false;
				}}
			>
				{{
					default: () => (
						<div class="_display:flex _flex-direction:column _gap:md">
							<div class="_display:flex _flex-direction:column _gap:xs">
								<label for="content-name" class="_font-size:sm _font-weight:medium">
									Full name
								</label>
								<IInput id="content-name" autocomplete="name" v-model:value={name.value} />
							</div>
							<div class="_display:flex _flex-direction:column _gap:xs">
								<label for="content-email" class="_font-size:sm _font-weight:medium">
									Email address
								</label>
								<IInput
									id="content-email"
									type="email"
									autocomplete="email"
									v-model:value={email.value}
								/>
							</div>
						</div>
					),
					actions: () => (
						<>
							<IButton
								variant="outline"
								label="Cancel"
								onClick={() => {
									open.value = false;
								}}
							/>
							<IButton
								color="primary"
								label="Save changes"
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
