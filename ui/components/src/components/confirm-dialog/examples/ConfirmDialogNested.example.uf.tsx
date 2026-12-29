import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDialog from "../../dialog/styled/IDialog.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import { confirmDialog } from "../confirm";
import IConfirmDialog from "../styled/IConfirmDialog.uf.tsx";

// The frame around an embed is as tall as its content, and the question opens inside it, so the example
// has a height of its own.
/**
 * "Discard changes?" over a Dialog. The Dialog stays open under the question, and gets focus back when
 * people keep editing.
 *
 * @category Components/Overlays/Confirm Dialog
 */
export default function ConfirmDialogNested() {
	const open = ref(false);
	const saved = ref("Atlas");
	const name = ref("Atlas 2");

	async function leave() {
		const discard =
			name.value === saved.value ||
			(await confirmDialog({
				title: "Discard changes?",
				description: `The project keeps its name, ${saved.value}.`,
				confirmLabel: "Discard changes",
				cancelLabel: "Keep editing",
				destructive: true,
			}));
		if (discard) {
			open.value = false;
		}
	}

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[26rem]">
			<IButton
				variant="outline"
				label="Rename project"
				onClick={() => {
					name.value = `${saved.value} 2`;
					open.value = true;
				}}
			/>
			<IDialog
				id="rename-project"
				size="sm"
				title="Rename project"
				open={open.value}
				onClose={() => leave()}
			>
				{{
					default: () => (
						<div class="_display:flex _flex-direction:column _gap:xs">
							<label for="project-name" class="_font-size:sm _font-weight:medium">
								Project name
							</label>
							<IInput id="project-name" autocomplete="off" v-model:value={name.value} />
						</div>
					),
					actions: () => (
						<>
							<IButton variant="outline" label="Cancel" onClick={() => leave()} />
							<IButton
								color="primary"
								label="Save name"
								onClick={() => {
									saved.value = name.value;
									open.value = false;
								}}
							/>
						</>
					),
				}}
			</IDialog>
			<IConfirmDialog />
		</div>
	);
}
