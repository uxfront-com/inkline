import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import { confirmDialog } from "../confirm";
import IConfirmDialog from "../styled/IConfirmDialog.uf.tsx";

// The frame around an embed is as tall as its content, and the question opens inside it, so the example
// has a height of its own.
/**
 * One question, and what it answered, with every prop of the Confirm Dialog left to its default.
 *
 * @category Components/Overlays/Confirm Dialog
 */
export default function ConfirmDialogPlayground() {
	const answer = ref("Nothing asked yet");

	async function ask() {
		answer.value = "Waiting for an answer";
		const yes = await confirmDialog({
			title: "Delete Atlas?",
			description: "This deletes the project and its 12 files for everyone. You can't undo it.",
			confirmLabel: "Delete project",
			cancelLabel: "Keep project",
			destructive: true,
		});
		answer.value = yes ? "The answer is true" : "The answer is false";
	}

	return (
		<div class="_display:flex _flex-direction:column _justify-content:center _align-items:center _gap:md _min-height:[26rem]">
			<IButton color="error" variant="outline" label="Delete project" onClick={() => ask()} />
			<p role="status" class="_margin:0 _font-size:sm">
				{answer.value}
			</p>
			<IConfirmDialog />
		</div>
	);
}
