import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import { confirmDialog } from "../confirm";
import IConfirmDialog from "../styled/IConfirmDialog.uf.tsx";

/** How long publishing takes here, in milliseconds. */
const PUBLISH_TIME = 2000;

// The frame around an embed is as tall as its content, and the question opens inside it, so the example
// has a height of its own.
/**
 * An action that takes 2 seconds, fails the first time, then works. The question stays open until it's
 * done, and says what went wrong in place.
 *
 * @category Components/Overlays/Confirm Dialog
 */
export default function ConfirmDialogAction() {
	const answer = ref("Version 2.4 is a draft.");

	async function publish() {
		let tries = 0;
		const yes = await confirmDialog({
			title: "Publish version 2.4?",
			description: "Everyone who follows Atlas gets an email. You can't take it back.",
			confirmLabel: "Publish version",
			cancelLabel: "Keep as draft",
			onConfirm: async () => {
				tries += 1;
				await new Promise((resolve) => {
					setTimeout(resolve, PUBLISH_TIME);
				});
				if (tries === 1) throw new Error("503");
			},
			errorMessage: "Version 2.4 is still a draft, since the server had a problem. Try again.",
		});
		answer.value = yes ? "Version 2.4 is out." : "Version 2.4 is still a draft.";
	}

	return (
		<div class="_display:flex _flex-direction:column _justify-content:center _align-items:center _gap:md _min-height:[26rem]">
			<IButton color="primary" label="Publish version" onClick={() => publish()} />
			<p role="status" class="_margin:0 _font-size:sm">
				{answer.value}
			</p>
			<IConfirmDialog busyLabel="Publishing" />
		</div>
	);
}
