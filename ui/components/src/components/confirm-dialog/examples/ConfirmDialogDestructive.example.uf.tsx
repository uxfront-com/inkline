import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import { confirmDialog } from "../confirm";
import IConfirmDialog from "../styled/IConfirmDialog.uf.tsx";

// The frame around an embed is as tall as its content, and the question opens inside it, so the example
// has a height of its own.
/**
 * A question about an action that destroys something, beside an ordinary one. Its yes button names what
 * goes, and the error color only adds to it.
 *
 * @category Components/Overlays/Confirm Dialog
 */
export default function ConfirmDialogDestructive() {
	const answer = ref("");

	async function remove() {
		const yes = await confirmDialog({
			title: "Delete Atlas?",
			description: "This deletes the project and its 12 files for everyone. You can't undo it.",
			confirmLabel: "Delete project",
			cancelLabel: "Keep project",
			destructive: true,
		});
		answer.value = yes ? "Atlas would be gone now." : "Nothing changed.";
	}

	async function send() {
		const yes = await confirmDialog({
			title: "Send the invoice to Ada?",
			description: "Ada gets an email with invoice 204, for €1,200. You can't take it back.",
			confirmLabel: "Send invoice",
			cancelLabel: "Not yet",
		});
		answer.value = yes ? "The invoice would be on its way." : "Nothing was sent.";
	}

	return (
		<div class="_display:flex _flex-direction:column _justify-content:center _align-items:center _gap:md _min-height:[26rem]">
			<div class="_display:flex _flex-wrap:wrap _justify-content:center _gap:sm">
				<IButton color="error" variant="outline" label="Delete project" onClick={() => remove()} />
				<IButton variant="outline" label="Send invoice" onClick={() => send()} />
			</div>
			{/* Always in the page, so screen readers announce what it says, and tall enough that nothing moves. */}
			<p role="status" class="_margin:0 _min-height:[1.5em] _font-size:sm">
				{answer.value}
			</p>
			<IConfirmDialog />
		</div>
	);
}
