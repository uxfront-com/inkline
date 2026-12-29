// A harness parent: a page with a Confirm Dialog, and controls that ask.
//
// - Each row has three buttons that ask to delete it. `after-<file>` deletes it once the answer is in,
//   `during-<file>` deletes it in `onConfirm`, and `next-<file>` does too, with focus for the next row.
// - `edit` opens a Dialog, and its `discard` button asks over it. `said` has the answer.
// - `leave`, in the same Dialog, asks too, and closes the Dialog on a yes.
//
// `host` and `second` render a Confirm Dialog each, so a test can take one away.
import { ref } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import { confirmDialog } from "../../../src/components/confirm-dialog/confirm";
import IConfirmDialog from "../../../src/components/confirm-dialog/styled/IConfirmDialog.uf.tsx";
import type { ConfirmDialogProps } from "../../../src/components/confirm-dialog/types.ts";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";

export interface ConfirmDialogCaseProps extends ConfirmDialogProps {
	host?: boolean;
	second?: boolean;
}

export default function ConfirmDialogCase({
	id,
	cancelLabel,
	busyLabel,
	errorMessage,
	size,
	host = true,
	second = false,
}: ConfirmDialogCaseProps) {
	const files = ref(["a", "b", "c"]);
	const editing = ref(false);
	const said = ref("");

	async function deleteAfter(file: string) {
		const yes = await confirmDialog({
			title: `Delete ${file}?`,
			confirmLabel: "Delete file",
			destructive: true,
		});
		if (yes) {
			files.value = files.value.filter((name) => name !== file);
		}
	}

	function deleteDuring(file: string) {
		void confirmDialog({
			title: `Delete ${file}?`,
			confirmLabel: "Delete file",
			destructive: true,
			onConfirm: async () => {
				await new Promise((resolve) => {
					setTimeout(resolve, 50);
				});
				files.value = files.value.filter((name) => name !== file);
			},
		});
	}

	function deleteForNext(file: string) {
		const next = files.value[files.value.indexOf(file) + 1];
		void confirmDialog({
			title: `Delete ${file}?`,
			confirmLabel: "Delete file",
			destructive: true,
			onConfirm: () => {
				files.value = files.value.filter((name) => name !== file);
			},
			returnFocus: () => document.querySelector<HTMLElement>(`button#next-${next}`),
		});
	}

	async function discard() {
		const yes = await confirmDialog({ title: "Discard changes?", confirmLabel: "Discard changes" });
		said.value = yes ? "yes" : "no";
	}

	async function leave() {
		const yes = await confirmDialog({ title: "Discard changes?", confirmLabel: "Discard changes" });
		if (yes) {
			editing.value = false;
		}
	}

	return (
		<main>
			<h1>Files</h1>
			<ul aria-label="Files">
				{files.value.map((file) => (
					<li key={file} data-row={file}>
						<IButton
							id={`after-${file}`}
							label={`Delete ${file}`}
							onClick={() => deleteAfter(file)}
						/>
						<IButton
							id={`during-${file}`}
							label={`Delete ${file} slowly`}
							onClick={() => deleteDuring(file)}
						/>
						<IButton
							id={`next-${file}`}
							label={`Delete ${file} and go on`}
							onClick={() => deleteForNext(file)}
						/>
					</li>
				))}
			</ul>
			<IButton
				id="edit"
				label="Edit"
				onClick={() => {
					editing.value = true;
				}}
			/>
			<IDialog
				id="editor"
				title="Edit project"
				open={editing.value}
				onClose={() => {
					editing.value = false;
				}}
			>
				{{
					actions: () => (
						<>
							<IButton id="discard" label="Discard" onClick={() => discard()} />
							<IButton id="leave" label="Leave" onClick={() => leave()} />
						</>
					),
				}}
			</IDialog>
			<p id="said">{said.value}</p>
			{host ? (
				<IConfirmDialog
					id={id}
					cancelLabel={cancelLabel}
					busyLabel={busyLabel}
					errorMessage={errorMessage}
					size={size}
					class="mine"
					data-testid="question"
				/>
			) : null}
			{second ? <IConfirmDialog id="second" /> : null}
		</main>
	);
}
