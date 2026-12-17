// A harness parent. `default` is a headless dialog with a field and an action, `close` one with a
// close button of its own, and `bare` one with a title and nothing else. It emits `close` with what
// the dialog says, and closes it.
import { defineEmits, ref } from "@uxfront/unframework";

import IDialogBase from "../../../src/components/dialog/headless/IDialogBase.uf.tsx";

export default function DialogBaseCase({
	scenario = "default",
}: {
	scenario?: "default" | "close" | "bare";
}) {
	const emit = defineEmits<{ close: [reason: string, value: string] }>();
	const open = ref(false);

	function closed(reason: string, value: string) {
		emit("close", reason, value);
		open.value = false;
	}

	return (
		<div>
			<button
				type="button"
				id="opener"
				onClick={() => {
					open.value = true;
				}}
			>
				Open
			</button>
			{scenario === "default" ? (
				<IDialogBase
					id="share"
					title="Share project"
					description="Anyone with the link can read it."
					open={open.value}
					onClose={closed}
					class="mine"
				>
					{{
						default: () => <input id="link" aria-label="Link" />,
						actions: () => <button type="button">Copy link</button>,
					}}
				</IDialogBase>
			) : null}
			{scenario === "close" ? (
				<IDialogBase id="share" title="Share project" open={open.value} onClose={closed}>
					{{
						close: () => (
							<button type="button" data-slot="close" class="mine-close">
								Done
							</button>
						),
					}}
				</IDialogBase>
			) : null}
			{scenario === "bare" ? (
				<IDialogBase id="share" title="Share project" open={open.value} onClose={closed} />
			) : null}
		</div>
	);
}
